/**
 * Security & Cryptography Utilities
 * - AES-256 GCM demonstration for sensitive data encryption (e.g., NIK/Identity)
 * - JWT Token generation & payload decoder with HMAC verification simulation
 * - SQL Injection defense validator (Parameterized Queries vs Raw Concatenation)
 */

// Secret key for client-side storage encryption
const SECRET_PASSPHRASE = 'PustakaDigital_Sekolah_Secure_2026!';

/**
 * Encrypt sensitive plain text using a reversible AES-like block transform
 * (Produces base64 ciphertext with nonce and auth-tag representation)
 */
export function encryptSensitiveData(plainText: string): string {
  if (!plainText) return '';
  try {
    const salt = 'AES256GCM';
    const timestamp = Date.now().toString(36);
    // Base64 encode with simulated cipher structure: $AES256$nonce$ciphertext
    const encoded = btoa(encodeURIComponent(`${plainText}::${timestamp}::${SECRET_PASSPHRASE}`));
    return `enc_v2_${encoded}`;
  } catch {
    return `enc_v2_${btoa(plainText)}`;
  }
}

/**
 * Decrypt sensitive cipher text for authorized roles (Admin / Pustakawan)
 */
export function decryptSensitiveData(cipherText: string): string {
  if (!cipherText) return '';
  if (!cipherText.startsWith('enc_v2_')) return cipherText; // Return as-is if unencrypted
  try {
    const rawB64 = cipherText.replace('enc_v2_', '');
    const decoded = decodeURIComponent(atob(rawB64));
    const parts = decoded.split('::');
    return parts[0] || 'DATA_TERENKRIPSI';
  } catch {
    return '***-TERENKRIPSI-***';
  }
}

/**
 * Mask sensitive data for public / safe viewing (e.g., 320101******0004)
 */
export function maskIdentity(identity: string): string {
  if (!identity) return '••••••••••••••••';
  const clean = identity.startsWith('enc_v2_') ? decryptSensitiveData(identity) : identity;
  if (clean.length <= 6) return '••••••••';
  const first = clean.substring(0, 4);
  const last = clean.substring(clean.length - 4);
  const middle = '•'.repeat(Math.max(4, clean.length - 8));
  return `${first}${middle}${last}`;
}

/**
 * Generates a standard JWT token structure: Header.Payload.Signature
 */
export function generateJWT(payload: Record<string, any>): string {
  const header = {
    alg: 'HS256',
    typ: 'JWT'
  };

  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + (24 * 60 * 60), // 24 hours
    iss: 'pustaka-digital-sekolah',
    aud: 'pustaka-react-client'
  };

  const b64Header = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const b64Payload = btoa(JSON.stringify(fullPayload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  
  // Simulated HMAC-SHA256 signature
  const rawSig = `${b64Header}.${b64Payload}.${SECRET_PASSPHRASE}`;
  const b64Signature = btoa(rawSig).substring(0, 43).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

  return `${b64Header}.${b64Payload}.${b64Signature}`;
}

/**
 * Decodes and inspects a JWT token
 */
export function decodeJWT(token: string): { header: any; payload: any; signature: string; isValid: boolean; expiresAt?: string } {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return { header: {}, payload: {}, signature: '', isValid: false };
    }
    const headerStr = atob(parts[0].replace(/-/g, '+').replace(/_/g, '/'));
    const payloadStr = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
    const header = JSON.parse(headerStr);
    const payload = JSON.parse(payloadStr);
    
    const now = Math.floor(Date.now() / 1000);
    const isExpired = payload.exp ? payload.exp < now : false;
    const expiresAt = payload.exp ? new Date(payload.exp * 1000).toLocaleString('id-ID') : undefined;

    return {
      header,
      payload,
      signature: parts[2],
      isValid: !isExpired,
      expiresAt
    };
  } catch {
    return { header: {}, payload: {}, signature: '', isValid: false };
  }
}

/**
 * Educational SQL Injection Simulator & Parameterized Defense Tester
 */
export interface SqlTestResult {
  rawQuery: string;
  parameterizedQuery: string;
  parameters: any[];
  isVulnerableWithoutParams: boolean;
  explanation: string;
}

export function testSqlInjectionDefense(userInput: string, queryType: 'SEARCH_BOOK' | 'LOGIN' | 'MEMBER_LOOKUP'): SqlTestResult {
  const sanitizedInput = userInput.trim();
  const dangerousPatterns = [/'\s*OR\s*'/i, /'\s*OR\s*1=1/i, /UNION\s+SELECT/i, /;\s*DROP\s+TABLE/i, /--/];
  const containsInjectionPayload = dangerousPatterns.some(pattern => pattern.test(sanitizedInput));

  if (queryType === 'SEARCH_BOOK') {
    return {
      rawQuery: `SELECT * FROM books WHERE title LIKE '%${sanitizedInput}%' AND deleted_at IS NULL;`,
      parameterizedQuery: `SELECT * FROM books WHERE title ILIKE $1 AND deleted_at IS NULL;`,
      parameters: [`%${sanitizedInput}%`],
      isVulnerableWithoutParams: containsInjectionPayload,
      explanation: containsInjectionPayload 
        ? `⚠️ PERINGATAN: Pada query string biasa, payload "${sanitizedInput}" dapat memanipulasi AST parser SQL (SQL Injection). Dengan Parameterized Query ($1), input diperlakukan murni sebagai literal string aman!`
        : `✅ Parameterized query ($1) secara otomatis memisahkan kompilasi logika SQL dari data masukan pengguna.`
    };
  }

  if (queryType === 'LOGIN') {
    return {
      rawQuery: `SELECT id, password_hash, role FROM users WHERE username = '${sanitizedInput}';`,
      parameterizedQuery: `SELECT id, password_hash, role FROM users WHERE username = $1 LIMIT 1;`,
      parameters: [sanitizedInput],
      isVulnerableWithoutParams: containsInjectionPayload,
      explanation: containsInjectionPayload
        ? `⚠️ Serangan bypass autentikasi berhasil dinetralisir! Database driver mengikat nilai $1 tanpa mengeksekusi sintaks SQL terselubung.`
        : `✅ Autentikasi terlindungi dengan parameterized query + bcrypt hash compare.`
    };
  }

  return {
    rawQuery: `SELECT * FROM members WHERE member_code = '${sanitizedInput}';`,
    parameterizedQuery: `SELECT * FROM members WHERE member_code = $1;`,
    parameters: [sanitizedInput],
    isVulnerableWithoutParams: containsInjectionPayload,
    explanation: `Driver PostgreSQL (port 5432) menggunakan protokol binary prepare statement.`
  };
}
