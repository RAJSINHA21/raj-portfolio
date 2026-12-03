const crypto = require("crypto");

const same = (a, b) => {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
};

// HTTP Basic auth. Admin is disabled entirely unless ADMIN_PASSWORD is set.
function adminAuth(req, res, next) {
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) {
    return res.status(404).render("errorPage", { error: "Page not found", code: 404 });
  }
  const user = process.env.ADMIN_USER || "admin";
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme === "Basic" && token) {
    const decoded = Buffer.from(token, "base64").toString();
    const i = decoded.indexOf(":");
    if (i >= 0 && (same(decoded.slice(0, i), user) & same(decoded.slice(i + 1), pass))) return next();
  }
  res.set("WWW-Authenticate", 'Basic realm="Portfolio admin", charset="UTF-8"');
  return res.status(401).render("errorPage", { error: "Authentication required", code: 401 });
}

// Basic-auth credentials are sent automatically by browsers, so reject cross-site POSTs.
function sameOrigin(req, res, next) {
  if (req.method !== "POST") return next();
  const src = req.headers.origin || req.headers.referer;
  try {
    if (src && new URL(src).host === req.headers.host) return next();
  } catch (_) { /* fall through */ }
  return res.status(403).render("errorPage", { error: "Cross-site request blocked", code: 403 });
}

module.exports = { adminAuth, sameOrigin };
