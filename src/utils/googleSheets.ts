export interface PublicOverviewPayload {
  totalResponses: number;
  interest: {
    yesCount: number;
    maybeCount: number;
    noCount: number;
    unknownCount: number;
    yesPercentage: number;
    maybePercentage: number;
    noPercentage: number;
    breakdown: Array<{
      label: 'Yes' | 'Maybe' | 'No' | 'Unknown';
      count: number;
      percentage: number;
      color: string;
    }>;
  };
  dates: {
    metrics: Array<{
      key: 'jan19_20' | 'jan21_22' | 'jan23_24';
      label: string;
      shortLabel: string;
      available: number;
      notAvailable: number;
      yesAvailable: number;
      maybeAvailable: number;
      total: number;
      availabilityPercentage: number;
    }>;
    mostAvailableDate: {
      key: 'jan19_20' | 'jan21_22' | 'jan23_24';
      label: string;
      shortLabel: string;
      available: number;
      notAvailable: number;
      yesAvailable: number;
      maybeAvailable: number;
      total: number;
      availabilityPercentage: number;
    } | null;
    compatibility: Array<{
      id: 'all3' | 'two' | 'one' | 'none';
      label: string;
      count: number;
      percentage: number;
    }>;
  };
  destinations: {
    rankings: Array<{
      name: string;
      count: number;
      percentage: number;
    }>;
    totalSelections: number;
    mostPopular: { name: string; count: number; percentage: number } | null;
    leastPopular: { name: string; count: number; percentage: number } | null;
    averagePerStudent: number;
  };
  day2: {
    rankings: Array<{
      label: string;
      count: number;
      percentage: number;
      isFlexible?: boolean;
    }>;
    flexibleCount: number;
    flexiblePercentage: number;
    topOption: { label: string; count: number; percentage: number } | null;
  };
  transport: {
    rankings: Array<{
      label: string;
      count: number;
      percentage: number;
      isFlexible?: boolean;
    }>;
    flexibleCount: number;
    flexiblePercentage: number;
    specificCount: number;
    specificPercentage: number;
    topSpecificOption: { label: string; count: number; percentage: number } | null;
  };
  accommodation: {
    rankings: Array<{
      label: string;
      count: number;
      percentage: number;
    }>;
  };
}

function isHtmlPayload(text: string, contentType: string | null): boolean {
  if (contentType && contentType.toLowerCase().includes('text/html')) {
    return true;
  }
  const head = text.trimStart().slice(0, 80).toLowerCase();
  return head.startsWith('<!doctype') || head.startsWith('<html');
}

export async function parseJsonSafely<T>(
  response: Response,
  fallbackError: string
): Promise<{ data: T | null; isHtml: boolean; errorMessage: string | null }> {
  const contentType = response.headers.get('content-type');
  const rawText = await response.text();

  if (isHtmlPayload(rawText, contentType)) {
    return {
      data: null,
      isHtml: true,
      errorMessage: 'Server is momentarily restarting. Please try again in a second.',
    };
  }

  try {
    const parsed = JSON.parse(rawText) as T & { error?: string };
    if (!response.ok) {
      return {
        data: null,
        isHtml: false,
        errorMessage: parsed?.error || fallbackError,
      };
    }
    return { data: parsed, isHtml: false, errorMessage: null };
  } catch {
    return {
      data: null,
      isHtml: false,
      errorMessage: fallbackError,
    };
  }
}

async function fetchWithRetryOnHtml(
  input: string,
  init: RequestInit
): Promise<Response> {
  const first = await fetch(input, init);
  const contentType = first.headers.get('content-type') || '';
  if (contentType.toLowerCase().includes('text/html')) {
    await new Promise((r) => setTimeout(r, 650));
    return fetch(input, init);
  }
  return first;
}

export async function fetchPublicOverview(
  signal?: AbortSignal
): Promise<PublicOverviewPayload> {
  let response: Response;
  try {
    response = await fetchWithRetryOnHtml('/api/public-analytics', {
      method: 'GET',
      cache: 'no-store',
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new Error('Unable to load dashboard analytics right now.');
  }

  const parsed = await parseJsonSafely<PublicOverviewPayload>(
    response,
    'Unable to load dashboard analytics right now.'
  );

  if (!parsed.data) {
    throw new Error(
      parsed.errorMessage || 'Unable to load dashboard analytics right now.'
    );
  }

  return parsed.data;
}

export async function fetchAdminCsv(
  authToken: string,
  signal?: AbortSignal
): Promise<string> {
  let response: Response;
  try {
    response = await fetchWithRetryOnHtml('/api/admin-csv', {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new Error(
      'Unable to reach the server right now. Check your connection and try refreshing.'
    );
  }

  if (response.status === 401) {
    throw new Error('Session expired. Please sign in again to access admin tabs.');
  }

  const text = await response.text();
  if (isHtmlPayload(text, response.headers.get('content-type'))) {
    throw new Error(
      'Server returned an unexpected HTML page while loading survey data. Please retry.'
    );
  }

  if (!response.ok) {
    let msg = 'Unable to load detailed trip responses right now.';
    try {
      const payload = JSON.parse(text) as { error?: string };
      if (payload.error) msg = payload.error;
    } catch {
      // Ignore
    }
    throw new Error(msg);
  }

  return text;
}
