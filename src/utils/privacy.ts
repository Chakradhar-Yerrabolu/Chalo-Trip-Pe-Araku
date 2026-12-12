const SENSITIVE_HEADER_PATTERNS = [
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

const PROTECTED_SURVEY_KEYWORDS = ['name', 'write here', 'suggestion'];

export function isSensitiveColumnHeader(header: string): boolean {
  const normalized = header.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!normalized) return false;

  if (PROTECTED_SURVEY_KEYWORDS.some((kw) => normalized.includes(kw))) {
    // Ensure "name" or "write here" is never accidentally stripped unless it explicitly says email/phone
    if (
      !normalized.includes('email') &&
      !normalized.includes('phone') &&
      !normalized.includes('mobile')
    ) {
      return false;
    }
  }

  return SENSITIVE_HEADER_PATTERNS.some((pattern) => normalized.includes(pattern));
}
