// HTTP Basic auth for the operator page (/operator, ADR 025). The demo's nightly reset deletes every account, so the
// operator signs in with a password from the server's environment instead of a FieldOps account. Used by proxy.ts
// (the 401 challenge) and again on the server by the page and its actions. Web Crypto only, so it runs anywhere.

export const OPERATOR_USER = "operator";
export const OPERATOR_REALM = 'Basic realm="FieldOps operator", charset="UTF-8"';

async function digest(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

/** Compares two strings in constant time (their SHA-256 digests, so the length doesn't leak either). */
export async function safeEqual(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i]! ^ y[i]!;
  return diff === 0;
}

/** Whether an Authorization header carries the operator's credentials. False when no password is configured. */
export async function isOperator(
  authorization: string | null,
  password: string | undefined,
): Promise<boolean> {
  if (!password || !authorization?.startsWith("Basic ")) return false;
  let decoded: string;
  try {
    decoded = new TextDecoder().decode(
      Uint8Array.from(atob(authorization.slice(6).trim()), (c) => c.charCodeAt(0)),
    );
  } catch {
    return false;
  }
  const sep = decoded.indexOf(":");
  if (sep < 0) return false;
  const [user, pass] = [decoded.slice(0, sep), decoded.slice(sep + 1)];
  // Both compared, always, so a wrong user name takes as long as a wrong password.
  const [okUser, okPass] = await Promise.all([safeEqual(user, OPERATOR_USER), safeEqual(pass, password)]);
  return okUser && okPass;
}
