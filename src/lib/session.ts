import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "session";
export const SESSION_SECONDS = 30 * 24 * 60 * 60;

function getSecret() {
  const secret = process.env.AUTH_SECRET ?? "";
  if (secret.length < 32)
    throw new Error("AUTH_SECRET debe tener al menos 32 caracteres (ver .env.example)");
  return new TextEncoder().encode(secret);
}

export function createSession(username: string) {
  return new SignJWT()
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(username)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(getSecret());
}

export async function isValidSession(token: string | undefined) {
  const secret = getSecret();
  const subject = process.env.AUTH_USER;
  if (!token || !subject) return false;
  try {
    await jwtVerify(token, secret, {
      algorithms: ["HS256"],
      subject,
      requiredClaims: ["exp"],
    });
    return true;
  } catch {
    return false;
  }
}
