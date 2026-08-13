const WINDOW_MS = Number(process.env.LOGIN_RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000);
const MAX_ATTEMPTS = Number(process.env.LOGIN_RATE_LIMIT_MAX || 8);

const attempts = new Map();

function getClientIp(req) {
  const forwardedFor = req.headers["x-forwarded-for"];

  if (typeof forwardedFor === "string" && forwardedFor.trim()) {
    return forwardedFor.split(",")[0].trim();
  }

  return req.ip || req.socket?.remoteAddress || "unknown";
}

function cleanupBucket(bucket, now) {
  bucket.hits = bucket.hits.filter((timestamp) => now - timestamp < WINDOW_MS);
}

export function loginRateLimit(req, res, next) {
  const now = Date.now();
  const key = getClientIp(req);
  const bucket = attempts.get(key) || { hits: [] };

  cleanupBucket(bucket, now);

  if (bucket.hits.length >= MAX_ATTEMPTS) {
    const retryAfterSeconds = Math.ceil((WINDOW_MS - (now - bucket.hits[0])) / 1000);
    res.setHeader("Retry-After", String(retryAfterSeconds));

    return res.status(429).json({
      ok: false,
      message:
        "Demasiados intentos de inicio de sesión. Esperá unos minutos antes de volver a intentar.",
    });
  }

  bucket.hits.push(now);
  attempts.set(key, bucket);

  next();
}
