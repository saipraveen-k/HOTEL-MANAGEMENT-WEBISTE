import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";

export const SESSION_COOKIE = "stayease_session";

export interface Session {
  uid: string;
  isAdmin: boolean;
  expires: number;
}

const googleKeys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")
);

/** Checks a Firebase ID token's signature. Returns null if it isn't genuine or has expired. */
export async function readSession(
  token: string | undefined,
  keys: JWTVerifyGetKey = googleKeys,
  projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
): Promise<Session | null> {
  if (!token || !projectId) return null;
  try {
    const { payload } = await jwtVerify(token, keys, {
      algorithms: ["RS256"],
      audience: projectId,
      issuer: `https://securetoken.google.com/${projectId}`,
      requiredClaims: ["sub", "exp"]
    });
    return { uid: payload.sub!, isAdmin: payload.role === "admin", expires: payload.exp! };
  } catch {
    return null;
  }
}
