import { validationResult } from 'express-validator';
import type { RequestHandler } from 'express';

const fieldsValidate: RequestHandler = (req, res, next): void => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    res.status(400).json({
      ok: false,
      message: 'Validation failed',
      errors: result.array()
    });
    return;
  }

  next();
};

export default fieldsValidate;
