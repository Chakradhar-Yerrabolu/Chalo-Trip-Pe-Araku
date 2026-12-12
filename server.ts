import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import Papa from 'papaparse';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD =
  process.env.NODE_ENV === 'production' ||
  (fs.existsSync(path.resolve(__dirname, 'dist', 'index.html')) &&
    !process.argv[1]?.endsWith('tsx') &&
    process.env.NODE_ENV !== 'development');

const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

// Kept strictly server-side so the Google Sheet URL/ID is never exposed to clients
const DEFAULT_SERVER_SHEET_ID = '11wl0uVh8AxHsg8y6Fsx9ZQC6F_ZoMjuJXks3Ls6JNMY';

function resolveServerSheetConfig(): { sheetId: string; gid: string } {
  const rawUrl = (process.env.GOOGLE_SHEET_URL ?? '').trim();
  const explicitId = (process.env.GOOGLE_SHEET_ID ?? '').trim();
  const explicitGid = (process.env.GOOGLE_SHEET_GID ?? '').trim();

  if (rawUrl) {
    const idMatch = rawUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/i);
    const gidMatch = rawUrl.match(/[?&#]gid=(\d+)/i);
    const parsedId = idMatch?.[1] || (/^[a-zA-Z0-9-_]{20,}$/.test(rawUrl) ? rawUrl : '');
    return {
      sheetId: parsedId || explicitId || DEFAULT_SERVER_SHEET_ID,
      gid: gidMatch?.[1] || explicitGid || '',
    };
  }

  return {
    sheetId: explicitId || DEFAULT_SERVER_SHEET_ID,
    gid: explicitGid,
  };
}

const { sheetId: SERVER_SHEET_ID, gid: SERVER_SHEET_GID } = resolveServerSheetConfig();

const DATA_DIR = path.resolve(__dirname, '.data');
const AUTH_STORE_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

interface PersistedAuthState {
  passwordHash: string;
  envFingerprint: string;
}

function getEnvPassword(): string {
  return (process.env.DASHBOARD_PASSWORD ?? '').trim();
}

function fingerprint(val: string): string {
  return crypto.createHash('sha256').update(val, 'utf8').digest('hex');
}

function loadPersistedAuth(): PersistedAuthState | null {
  try {
    if (!fs.existsSync(AUTH_STORE_FILE)) return null;
    const raw = fs.readFileSync(AUTH_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedAuthState>;
    if (
      typeof parsed.passwordHash === 'string' &&
      parsed.passwordHash.includes(':')
    ) {
      return {
        passwordHash: parsed.passwordHash,
        envFingerprint:
          typeof parsed.envFingerprint === 'string' ? parsed.envFingerprint : '',
      };
    }
  } catch {
    // Ignore corrupt store
  }
  return null;
}

function savePersistedAuth(state: PersistedAuthState): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(AUTH_STORE_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch {
    // Keep in-memory fallback if filesystem is read-only
  }
}

let inMemoryAuthOverride: PersistedAuthState | null = loadPersistedAuth();

function getActiveAuthVerifier():
  | { mode: 'hash'; hash: string }
  | { mode: 'env'; secret: string }
  | { mode: 'none' } {
  const envPw = getEnvPassword();
  const envFp = envPw ? fingerprint(envPw) : '';

  if (inMemoryAuthOverride) {
    // If .env DASHBOARD_PASSWORD was updated to a new value, let .env override
    if (envPw && inMemoryAuthOverride.envFingerprint !== envFp) {
      return { mode: 'env', secret: envPw };
    }
    return { mode: 'hash', hash: inMemoryAuthOverride.passwordHash };
  }

  if (envPw.length > 0) {
    return { mode: 'env', secret: envPw };
  }

  return { mode: 'none' };
}

function hashScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScrypt(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expectedBuf = Buffer.from(keyHex, 'hex');
  const actualBuf = crypto.scryptSync(password, salt, 64);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function verifyConstantTime(input: string, target: string): boolean {
  const inputHash = crypto.createHash('sha256').update(input, 'utf8').digest();
  const targetHash = crypto.createHash('sha256').update(target, 'utf8').digest();
  return crypto.timingSafeEqual(inputHash, targetHash);
}

function verifySubmittedPassword(password: string): boolean {
  const active = getActiveAuthVerifier();
  if (active.mode === 'hash') return verifyScrypt(password, active.hash);
  if (active.mode === 'env') return verifyConstantTime(password, active.secret);
  return false;
}

function signSessionToken(): string {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({ iat: now, exp: now + TOKEN_TTL_MS }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    ) as { exp?: number };
    return typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !verifySessionToken(token)) {
    res.status(401).json({ error: 'Admin password required.' });
    return;
  }
  next();
}

// ============================================================================
// Server-side Google Sheet fetch & aggregate computation (protects sheet URL & PII)
// ============================================================================
const SENSITIVE_PATTERNS = [
  'email',
  'e-mail',
  'phone',
  'mobile',
  'telephone',
  'timestamp',
  'contact number',
  'contact_number',
  'contact no',
];

function isSensitiveHeader(h: string): boolean {
  const n = h.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!n) return false;
  if (
    (n.includes('name') || n.includes('write here') || n.includes('suggestion')) &&
    !n.includes('email') &&
    !n.includes('phone') &&
    !n.includes('mobile')
  ) {
    return false;
  }
  return SENSITIVE_PATTERNS.some((p) => n.includes(p));
}

function normSpace(v: string): string {
  return v.replace(/\s+/g, ' ').trim();
}

const DEST_ALIASES = new Map<string, string>([
  ['katika waterfalls', 'Katika Waterfalls'],
  ['katika waterfall', 'Katika Waterfalls'],
  ['katiki waterfalls', 'Katika Waterfalls'],
  ['katiki waterfall', 'Katika Waterfalls'],
  ['borra caves', 'Borra Caves'],
  ['borra cave', 'Borra Caves'],
  ['chocolate factory', 'Chocolate Factory'],
  ['pinery garden', 'Pinery Garden'],
  ['pine garden', 'Pinery Garden'],
  ['pinery gardens', 'Pinery Garden'],
  ['wooden bridge', 'Wooden Bridge'],
  ['chaparai waterfalls', 'Chaparai Waterfalls'],
  ['chaparai waterfall', 'Chaparai Waterfalls'],
  ['chaparai', 'Chaparai Waterfalls'],
  ['padmapuram gardens', 'Padmapuram Gardens'],
  ['padmapuram garden', 'Padmapuram Gardens'],
  ['tribal museum', 'Tribal Museum'],
  ['coffee plantations', 'Coffee Plantations'],
  ['coffee plantation', 'Coffee Plantations'],
  ['view points', 'View Points'],
  ['view point', 'View Points'],
  ['viewpoints', 'View Points'],
  ['viewpoint', 'View Points'],
  ['balda caves', 'Balda Caves'],
  ['balda cave', 'Balda Caves'],
  ['sunflower spot', 'Sunflower Spot'],
  ['sunflower spots', 'Sunflower Spot'],
  ['hot air balloon', 'Hot Air Balloon'],
  ['hot air baloon', 'Hot Air Balloon'],
]);

function parseDestinationsLite(rawCell: string): string[] {
  const cleaned = normSpace(rawCell);
  if (!cleaned) return [];
  const parts = cleaned
    .split(',')
    .map((p) => normSpace(p))
    .filter(Boolean);
  const out = new Set<string>();
  let inComment = false;
  for (const seg of parts) {
    const key = seg.toLowerCase().replace(/[.!?]+$/g, '').trim();
    const canonical = DEST_ALIASES.get(key);
    if (canonical && !inComment) {
      out.add(canonical);
      continue;
    }
    const wordCount = seg.split(/\s+/).length;
    if (
      inComment ||
      seg.length > 42 ||
      wordCount > 5 ||
      /[.!?]/.test(seg)
    ) {
      inComment = true;
      continue;
    }
    if (canonical) out.add(canonical);
    else {
      out.add(
        seg
          .split(/\s+/)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(' ')
      );
    }
  }
  return Array.from(out);
}

async function fetchRawSheetCsv(): Promise<string> {
  const targetUrl = new URL(
    `https://docs.google.com/spreadsheets/d/${encodeURIComponent(SERVER_SHEET_ID)}/gviz/tq`
  );
  targetUrl.searchParams.set('tqx', 'out:csv');
  if (SERVER_SHEET_GID) {
    targetUrl.searchParams.set('gid', SERVER_SHEET_GID);
  }

  const upstream = await fetch(targetUrl.toString(), {
    method: 'GET',
    headers: { Accept: 'text/csv,text/plain,*/*' },
  });

  if (!upstream.ok) {
    throw new Error('Survey data source is temporarily unavailable.');
  }

  const csvText = await upstream.text();
  const head = csvText.trimStart().slice(0, 200).toLowerCase();
  if (
    head.startsWith('<!doctype html') ||
    head.startsWith('<html') ||
    head.includes('accounts.google.com')
  ) {
    throw new Error('Survey spreadsheet access is restricted.');
  }

  return csvText;
}

function buildPublicSummaryFromCsv(csvText: string) {
  const parsed = Papa.parse<string[]>(csvText, {
    header: false,
    skipEmptyLines: false,
  });
  const rows = parsed.data;
  const headerIdx = rows.findIndex((r) => r.some((c) => normSpace(c).length > 0));
  if (headerIdx === -1) {
    throw new Error('Survey spreadsheet has no headers.');
  }
  const headers = rows[headerIdx];

  const col: Record<string, number | null> = {
    interest: null,
    d19: null,
    d21: null,
    d23: null,
    dest: null,
    day2: null,
    transport: null,
    accom: null,
  };

  headers.forEach((rawH, idx) => {
    const clean = normSpace(rawH);
    if (!clean || isSensitiveHeader(clean)) return;
    const norm = clean
      .toLowerCase()
      .replace(/[\[\]()?:.,]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (norm.includes('interested') && col.interest === null) col.interest = idx;
    else if (norm.includes('19') && norm.includes('20') && col.d19 === null) col.d19 = idx;
    else if (norm.includes('21') && norm.includes('22') && col.d21 === null) col.d21 = idx;
    else if (norm.includes('23') && norm.includes('24') && col.d23 === null) col.d23 = idx;
    else if ((norm.includes('mandatory') || norm.includes('visit places')) && col.dest === null) col.dest = idx;
    else if ((norm.includes('day 2') || norm.includes('day2')) && col.day2 === null) col.day2 = idx;
    else if (norm.includes('transport') && col.transport === null) col.transport = idx;
    else if ((norm.includes('accomodation') || norm.includes('accommodation')) && col.accom === null) col.accom = idx;
  });

  const getC = (r: string[], k: string) => {
    const i = col[k];
    return i !== null && i >= 0 && i < r.length ? r[i] ?? '' : '';
  };

  let total = 0;
  let yesCount = 0;
  let maybeCount = 0;
  let noCount = 0;
  let unknownInterest = 0;

  const dateStats = {
    jan19_20: { avail: 0, notAvail: 0, yesAvail: 0, maybeAvail: 0 },
    jan21_22: { avail: 0, notAvail: 0, yesAvail: 0, maybeAvail: 0 },
    jan23_24: { avail: 0, notAvail: 0, yesAvail: 0, maybeAvail: 0 },
  };
  let compatAll3 = 0;
  let compat2 = 0;
  let compat1 = 0;
  let compat0 = 0;

  const destCounts = new Map<string, number>();
  let totalDestSelections = 0;

  const day2Counts = new Map<string, { count: number; isFlexible: boolean }>();
  const transportCounts = new Map<string, { count: number; isFlexible: boolean }>();
  const accomCounts = new Map<string, number>();
  const comboCounts = new Map<string, { options: string[]; count: number }>();

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r || !r.some((c) => normSpace(c).length > 0)) continue;

    total += 1;
    const intNorm = normSpace(getC(r, 'interest')).toLowerCase();
    const interest =
      intNorm === 'yes' || intNorm === 'y'
        ? 'Yes'
        : intNorm === 'may be' || intNorm === 'maybe'
        ? 'Maybe'
        : intNorm === 'no' || intNorm === 'n'
        ? 'No'
        : 'Unknown';

    if (interest === 'Yes') yesCount++;
    else if (interest === 'Maybe') maybeCount++;
    else if (interest === 'No') noCount++;
    else unknownInterest++;

    const checkDate = (raw: string, bucket: typeof dateStats.jan19_20) => {
      const s = normSpace(raw).toLowerCase();
      if (s === 'available') {
        bucket.avail++;
        if (interest === 'Yes') bucket.yesAvail++;
        if (interest === 'Maybe') bucket.maybeAvail++;
        return 1;
      }
      if (s === 'not available' || s === 'unavailable') {
        bucket.notAvail++;
      }
      return 0;
    };

    const aCount =
      checkDate(getC(r, 'd19'), dateStats.jan19_20) +
      checkDate(getC(r, 'd21'), dateStats.jan21_22) +
      checkDate(getC(r, 'd23'), dateStats.jan23_24);

    if (aCount === 3) compatAll3++;
    else if (aCount === 2) compat2++;
    else if (aCount === 1) compat1++;
    else compat0++;

    const dests = parseDestinationsLite(getC(r, 'dest'));
    for (const d of dests) {
      totalDestSelections++;
      destCounts.set(d, (destCounts.get(d) ?? 0) + 1);
    }

    const d2Raw = normSpace(getC(r, 'day2'));
    const d2Lower = d2Raw.toLowerCase();
    const d2Label = !d2Raw
      ? 'Not specified'
      : d2Lower.includes('vanajangi') || d2Lower.includes('vanjangi')
      ? 'Vanajangi'
      : d2Lower.includes('lambasinghi') || d2Lower.includes('lambasingi')
      ? 'Lambasinghi'
      : d2Lower.includes('balda')
      ? 'Balda Caves'
      : d2Lower.includes('any thing is fine') || d2Lower.includes('anything is fine')
      ? 'Anything is fine'
      : d2Raw;
    const d2Flex = d2Label === 'Anything is fine';
    const d2Prev = day2Counts.get(d2Label);
    if (d2Prev) d2Prev.count++;
    else day2Counts.set(d2Label, { count: 1, isFlexible: d2Flex });

    const tRaw = normSpace(getC(r, 'transport'))
      .replace(/\(\s+/g, '(')
      .replace(/\s+\)/g, ')');
    const tLower = tRaw.toLowerCase();
    const tLabel = !tRaw
      ? 'Not specified'
      : tLower.includes('any thing is fine') || tLower.includes('anything is fine')
      ? 'Anything is fine'
      : tLower.includes('bus') && tLower.includes('40')
      ? 'Bus (40 seater)'
      : tLower.includes('tempo') && tLower.includes('17')
      ? 'Tempo (17 seater)'
      : tLower.includes('train')
      ? 'Train (half day gets wasted)'
      : tRaw;
    const tFlex = tLabel === 'Anything is fine';
    const tPrev = transportCounts.get(tLabel);
    if (tPrev) tPrev.count++;
    else transportCounts.set(tLabel, { count: 1, isFlexible: tFlex });

    const aRaw = normSpace(getC(r, 'accom'));
    const aParts = aRaw
      ? aRaw
          .split(',')
          .map((p) => normSpace(p).replace(/\(\s+/g, '(').replace(/\s+\)/g, ')'))
          .filter(Boolean)
      : [];
    const aSet = new Set<string>();
    for (const p of aParts) {
      const pl = p.toLowerCase();
      if (pl === 'tents' || pl === 'tent') aSet.add('Tents');
      else if (pl.includes('room') && pl.includes('4')) aSet.add('Room (4 membered)');
      else if (pl.includes('room') && pl.includes('3')) aSet.add('Room (3 membered)');
      else aSet.add(p);
    }
    const aArr = Array.from(aSet).sort();
    for (const opt of aArr) {
      accomCounts.set(opt, (accomCounts.get(opt) ?? 0) + 1);
    }
    const comboKey = aArr.join(' | ');
    const cPrev = comboCounts.get(comboKey);
    if (cPrev) cPrev.count++;
    else comboCounts.set(comboKey, { options: aArr, count: 1 });
  }

  const pct = (part: number) =>
    total > 0 ? Math.round((part / total) * 1000) / 10 : 0;

  const dateMetrics = [
    {
      key: 'jan19_20',
      label: 'Jan 19 - 20',
      shortLabel: 'Jan 19–20',
      available: dateStats.jan19_20.avail,
      notAvailable: dateStats.jan19_20.notAvail,
      yesAvailable: dateStats.jan19_20.yesAvail,
      maybeAvailable: dateStats.jan19_20.maybeAvail,
      total,
      availabilityPercentage: pct(dateStats.jan19_20.avail),
    },
    {
      key: 'jan21_22',
      label: 'Jan 21 - 22',
      shortLabel: 'Jan 21–22',
      available: dateStats.jan21_22.avail,
      notAvailable: dateStats.jan21_22.notAvail,
      yesAvailable: dateStats.jan21_22.yesAvail,
      maybeAvailable: dateStats.jan21_22.maybeAvail,
      total,
      availabilityPercentage: pct(dateStats.jan21_22.avail),
    },
    {
      key: 'jan23_24',
      label: 'Jan 23 - 24',
      shortLabel: 'Jan 23–24',
      available: dateStats.jan23_24.avail,
      notAvailable: dateStats.jan23_24.notAvail,
      yesAvailable: dateStats.jan23_24.yesAvail,
      maybeAvailable: dateStats.jan23_24.maybeAvail,
      total,
      availabilityPercentage: pct(dateStats.jan23_24.avail),
    },
  ];

  const mostAvailableDate = dateMetrics.reduce((best, cur) =>
    cur.available > best.available ? cur : best
  );

  const destinationRankings = Array.from(destCounts.entries())
    .map(([name, count]) => ({ name, count, percentage: pct(count) }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const day2Rankings = Array.from(day2Counts.entries())
    .map(([label, m]) => ({
      label,
      count: m.count,
      percentage: pct(m.count),
      isFlexible: m.isFlexible,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const transportRankings = Array.from(transportCounts.entries())
    .map(([label, m]) => ({
      label,
      count: m.count,
      percentage: pct(m.count),
      isFlexible: m.isFlexible,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const accomRankings = Array.from(accomCounts.entries())
    .map(([label, count]) => ({ label, count, percentage: pct(count) }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const tFlexCount = transportRankings
    .filter((t) => t.isFlexible)
    .reduce((a, b) => a + b.count, 0);
  const tSpecCount = transportRankings
    .filter((t) => !t.isFlexible && t.label !== 'Not specified')
    .reduce((a, b) => a + b.count, 0);

  const d2FlexCount = day2Rankings
    .filter((d) => d.isFlexible)
    .reduce((a, b) => a + b.count, 0);

  return {
    totalResponses: total,
    interest: {
      yesCount,
      maybeCount,
      noCount,
      unknownCount: unknownInterest,
      yesPercentage: pct(yesCount),
      maybePercentage: pct(maybeCount),
      noPercentage: pct(noCount),
      breakdown: [
        { label: 'Yes', count: yesCount, percentage: pct(yesCount), color: '#059669' },
        { label: 'Maybe', count: maybeCount, percentage: pct(maybeCount), color: '#D97706' },
        { label: 'No', count: noCount, percentage: pct(noCount), color: '#64748B' },
      ],
    },
    dates: {
      metrics: dateMetrics,
      mostAvailableDate,
      compatibility: [
        { id: 'all3', label: 'All 3 date windows', count: compatAll3, percentage: pct(compatAll3) },
        { id: 'two', label: 'Exactly 2 date windows', count: compat2, percentage: pct(compat2) },
        { id: 'one', label: 'Exactly 1 date window', count: compat1, percentage: pct(compat1) },
        { id: 'none', label: 'Unavailable for all 3', count: compat0, percentage: pct(compat0) },
      ],
    },
    destinations: {
      rankings: destinationRankings,
      totalSelections: totalDestSelections,
      mostPopular: destinationRankings[0] ?? null,
      leastPopular: destinationRankings[destinationRankings.length - 1] ?? null,
      averagePerStudent:
        total > 0 ? Math.round((totalDestSelections / total) * 10) / 10 : 0,
    },
    day2: {
      rankings: day2Rankings,
      flexibleCount: d2FlexCount,
      flexiblePercentage: pct(d2FlexCount),
      topOption:
        day2Rankings.find((d) => !d.isFlexible && d.label !== 'Not specified') ??
        day2Rankings[0] ??
        null,
    },
    transport: {
      rankings: transportRankings,
      flexibleCount: tFlexCount,
      flexiblePercentage: pct(tFlexCount),
      specificCount: tSpecCount,
      specificPercentage: pct(tSpecCount),
      topSpecificOption:
        transportRankings.find((t) => !t.isFlexible && t.label !== 'Not specified') ??
        null,
    },
    accommodation: {
      rankings: accomRankings,
    },
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Auth status
  app.get('/api/auth/status', (_req: Request, res: Response) => {
    const active = getActiveAuthVerifier();
    const configured = active.mode !== 'none';
    res.json({
      configured,
      needsSetup: !configured,
    });
  });

  // First-run setup when DASHBOARD_PASSWORD is unset in .env
  app.post('/api/auth/setup', (req: Request, res: Response) => {
    const active = getActiveAuthVerifier();
    if (active.mode !== 'none') {
      res.status(409).json({
        error: 'Admin password is already configured. Please sign in.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.trim().length < 6) {
      res.status(400).json({
        error: 'Password must be at least 6 characters long.',
      });
      return;
    }

    const envPw = getEnvPassword();
    const nextState: PersistedAuthState = {
      passwordHash: hashScrypt(password),
      envFingerprint: envPw ? fingerprint(envPw) : '',
    };
    inMemoryAuthOverride = nextState;
    savePersistedAuth(nextState);

    const token = signSessionToken();
    res.json({ token });
  });

  // Password login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Please enter the admin password.' });
      return;
    }

    const active = getActiveAuthVerifier();
    if (active.mode === 'none') {
      res.status(400).json({
        error: 'No password has been set yet. Create the admin password first.',
      });
      return;
    }

    if (!verifySubmittedPassword(password)) {
      res.status(401).json({ error: 'Incorrect password. Please try again.' });
      return;
    }

    const token = signSessionToken();
    res.json({ token });
  });

  // Admin password update (requires current valid admin session + current password)
  app.post('/api/auth/change-password', requireAuth, (req: Request, res: Response) => {
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || !newPassword) {
      res.status(400).json({
        error: 'Both current password and new password are required.',
      });
      return;
    }

    if (newPassword.trim().length < 6) {
      res.status(400).json({
        error: 'New password must be at least 6 characters long.',
      });
      return;
    }

    if (!verifySubmittedPassword(currentPassword)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    const envPw = getEnvPassword();
    const nextState: PersistedAuthState = {
      passwordHash: hashScrypt(newPassword),
      envFingerprint: envPw ? fingerprint(envPw) : '',
    };
    inMemoryAuthOverride = nextState;
    savePersistedAuth(nextState);

    // Issue fresh session token
    const token = signSessionToken();
    res.json({ ok: true, token });
  });

  app.get('/api/auth/verify', requireAuth, (_req: Request, res: Response) => {
    res.json({ authenticated: true });
  });

  // Public aggregate dashboard endpoint: zero student names, zero advices, zero spreadsheet links
  app.get('/api/public-analytics', async (_req: Request, res: Response) => {
    try {
      const csvText = await fetchRawSheetCsv();
      const summary = buildPublicSummaryFromCsv(csvText);
      res.setHeader('Cache-Control', 'no-store');
      res.json(summary);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to load trip analytics right now.';
      res.status(502).json({ error: msg });
    }
  });

  // Admin-only full dataset endpoint (returns sanitized CSV without exposing sheet ID/URL)
  app.get('/api/admin-csv', requireAuth, async (_req: Request, res: Response) => {
    try {
      const csvText = await fetchRawSheetCsv();
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).send(csvText);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to load trip survey data right now.';
      res.status(502).json({ error: msg });
    }
  });

  // Never allow /api/* requests to fall through to Vite/SPA HTML fallback
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*splat', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Chalo Trip Pe Araku server listening on port ${PORT}`);
  });
}

void startServer();
