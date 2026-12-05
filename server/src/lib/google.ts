import { OAuth2Client } from "google-auth-library";

// Client ID bukan rahasia: browser setiap pengunjung juga menerimanya.
const clientId = () =>
  process.env.GOOGLE_CLIENT_ID || "940851500628-q16vlb0kqfeai83gpm5mmrbdhqqs2ha9.apps.googleusercontent.com";

const client = new OAuth2Client();

// Memeriksa tanda tangan, penerima (audience), penerbit, dan masa berlaku token dari Google.
export const verifyGoogleToken = async (idToken: string) => {
  const ticket = await client.verifyIdToken({ idToken, audience: clientId() });
  const payload = ticket.getPayload();
  if (!payload?.sub || !payload.email || !payload.email_verified) return null;
  return { sub: payload.sub, email: payload.email, name: payload.name ?? "", issuedAt: payload.iat * 1000 };
};
