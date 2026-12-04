import { timingSafeEqual } from 'node:crypto';
import type { RequestHandler } from 'express';
import { config } from '../config/config';

const apiKeyValidate: RequestHandler = (req, res, next): void => {
  if (!config.apiKey) {
    res.status(500).json({
      ok: false,
      message: 'API key authentication is not configured',
      errors: []
    });
    return;
  }

  const providedKey = req.get('X-API-Key');
  if (!providedKey) {
    res.status(401).json({
      ok: false,
      message: 'X-API-Key header is required',
      errors: []
    });
    return;
  }

  const expected = Buffer.from(config.apiKey);
  const provided = Buffer.from(providedKey);
  if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) {
    res.status(403).json({
      ok: false,
      message: 'Invalid API key',
      errors: []
    });
    return;
  }

  next();
};

export default apiKeyValidate;
