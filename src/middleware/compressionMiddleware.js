const zlib = require("zlib");

const COMPRESSIBLE_RE =
  /json|text|javascript|ecmascript|xml|svg\+xml/i;
const MIN_COMPRESS_BYTES = 1024;

/**
 * Lightweight Brotli/Gzip response compression middleware built on Node's zlib.
 * Avoids external package dependencies while shrinking JSON payloads by 70-85%.
 */
const compressionMiddleware = (req, res, next) => {
  if (req.method === "HEAD") {
    return next();
  }

  const acceptEncoding = String(req.headers["accept-encoding"] || "");
  const supportsBr = /\bbr\b/i.test(acceptEncoding);
  const supportsGzip = /\bgzip\b/i.test(acceptEncoding);

  if (!supportsBr && !supportsGzip) {
    return next();
  }

  const originalSend = res.send.bind(res);

  res.send = (body) => {
    if (
      res.headersSent ||
      res.getHeader("Content-Encoding") ||
      body === undefined ||
      body === null
    ) {
      return originalSend(body);
    }

    const contentType = String(res.getHeader("Content-Type") || "");
    const isStringOrBuffer =
      typeof body === "string" || Buffer.isBuffer(body);

    if (!isStringOrBuffer) {
      return originalSend(body);
    }

    if (contentType && !COMPRESSIBLE_RE.test(contentType)) {
      return originalSend(body);
    }

    const rawBuffer = Buffer.isBuffer(body)
      ? body
      : Buffer.from(body, "utf8");

    if (rawBuffer.length < MIN_COMPRESS_BYTES) {
      return originalSend(body);
    }

    const encoding = supportsBr ? "br" : "gzip";
    const compress = supportsBr
      ? (buf, cb) =>
          zlib.brotliCompress(
            buf,
            {
              params: {
                [zlib.constants.BROTLI_PARAM_QUALITY]: 4
              }
            },
            cb
          )
      : (buf, cb) => zlib.gzip(buf, { level: 6 }, cb);

    compress(rawBuffer, (err, compressed) => {
      if (err || res.headersSent) {
        return originalSend(body);
      }

      res.setHeader("Content-Encoding", encoding);
      res.setHeader("Vary", "Accept-Encoding");
      res.setHeader("Content-Length", compressed.length);
      return originalSend(compressed);
    });

    return res;
  };

  return next();
};

module.exports = compressionMiddleware;
