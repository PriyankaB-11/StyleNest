import crypto from "node:crypto";
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString("hex");
const SESSION_COOKIE_NAME = "sn_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
function getSigningSecret() {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (serviceKey && serviceKey.length >= 16) {
    return crypto.createHmac("sha256", "stylenest-session-signing-key-v1").update(serviceKey).digest("hex");
  }
  return EPHEMERAL_SECRET;
}
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}
function constantTimeEqual(a, b) {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
function signAuthToken(user) {
  const payload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Date.now() + 1e3 * SESSION_MAX_AGE_SECONDS
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSigningSecret()).update(encodedPayload).digest("base64url");
  return `${encodedPayload}.${sig}`;
}
function verifyAuthToken(token) {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;
  const expectedSig = crypto.createHmac("sha256", getSigningSecret()).update(encodedPayload).digest("base64url");
  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    );
    if (!parsed || !parsed.sub || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
function toPublicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt
  };
}
function isHttpsRequest(req) {
  if (req.secure) return true;
  const proto = req.headers["x-forwarded-proto"];
  if (typeof proto === "string" && proto.split(",")[0].trim() === "https") {
    return true;
  }
  return Boolean(process.env.VERCEL);
}
function setSessionCookie(req, res, token) {
  const encoded = encodeURIComponent(token);
  const https = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encoded}`,
    "Path=/",
    `Max-Age=${SESSION_MAX_AGE_SECONDS}`,
    "HttpOnly",
    https ? "SameSite=None" : "SameSite=Lax"
  ];
  if (https) {
    parts.push("Secure", "Partitioned");
  }
  res.append("Set-Cookie", parts.join("; "));
}
function clearSessionCookie(req, res) {
  const https = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "Max-Age=0",
    "HttpOnly",
    https ? "SameSite=None" : "SameSite=Lax"
  ];
  if (https) {
    parts.push("Secure", "Partitioned");
  }
  res.append("Set-Cookie", parts.join("; "));
}
function parseCookies(header) {
  if (!header) return {};
  const result = {};
  for (const pair of header.split(";")) {
    const idx = pair.indexOf("=");
    if (idx <= 0) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}
function extractAuthToken(req) {
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) {
    const token = header.slice("Bearer ".length).trim();
    if (token) return { token, source: "bearer" };
  }
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[SESSION_COOKIE_NAME]?.trim();
  if (cookieToken) {
    return { token: cookieToken, source: "cookie" };
  }
  return null;
}
function hasSessionCookie(req) {
  const cookies = parseCookies(req.headers.cookie);
  return Boolean(cookies[SESSION_COOKIE_NAME]?.trim());
}
function hasValidCookieCsrf(req) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method.toUpperCase())) {
    return true;
  }
  const xRequestedWith = req.headers["x-requested-with"];
  if (typeof xRequestedWith === "string" && xRequestedWith.trim().length > 0) {
    return true;
  }
  const hostHeader = typeof req.headers["x-forwarded-host"] === "string" && req.headers["x-forwarded-host"].split(",")[0].trim() || req.headers.host || "";
  const origin = req.headers.origin;
  if (typeof origin === "string" && hostHeader) {
    try {
      if (new URL(origin).host === hostHeader) return true;
    } catch {
      return false;
    }
  }
  return false;
}
function optionalAuth(req, _res, next) {
  const extracted = extractAuthToken(req);
  if (extracted) {
    const payload = verifyAuthToken(extracted.token);
    if (payload) {
      req.auth = payload;
    }
  }
  next();
}
function requireAuth(req, res, next) {
  const extracted = extractAuthToken(req);
  if (!extracted) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  if (extracted.source === "cookie" && !hasValidCookieCsrf(req)) {
    res.status(403).json({ error: "Cross-site request validation failed." });
    return;
  }
  const payload = verifyAuthToken(extracted.token);
  if (!payload) {
    res.status(401).json({ error: "Session expired or invalid. Please sign in again." });
    return;
  }
  req.auth = payload;
  next();
}
function requireAdmin(req, res, next) {
  const extracted = extractAuthToken(req);
  if (!extracted) {
    res.status(401).json({ error: "Admin authentication required." });
    return;
  }
  if (extracted.source === "cookie" && !hasValidCookieCsrf(req)) {
    res.status(403).json({ error: "Cross-site request validation failed." });
    return;
  }
  const payload = verifyAuthToken(extracted.token);
  if (!payload) {
    res.status(401).json({ error: "Admin session expired or invalid." });
    return;
  }
  if (payload.role !== "admin") {
    res.status(403).json({ error: "Administrator privileges required." });
    return;
  }
  req.auth = payload;
  next();
}
export {
  SESSION_COOKIE_NAME,
  clearSessionCookie,
  constantTimeEqual,
  hasSessionCookie,
  hasValidCookieCsrf,
  hashPassword,
  optionalAuth,
  requireAdmin,
  requireAuth,
  setSessionCookie,
  signAuthToken,
  toPublicUser,
  verifyAuthToken,
  verifyPassword
};
