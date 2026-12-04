import { TokenExpiredError } from 'jsonwebtoken';
import type { RequestHandler } from 'express';
import { verifyJwt } from '../helpers/jwt';

const jwtValidate: RequestHandler = (req, res, next): void => {
  const authorization = req.get('Authorization');
  const [scheme, token] = authorization?.split(' ') ?? [];

  if (scheme !== 'Bearer' || !token) {
    res.status(401).json({
      ok: false,
      message: 'A Bearer token is required',
      errors: []
    });
    return;
  }

  try {
    req.user = verifyJwt(token);
    next();
  } catch (error: unknown) {
    res.status(401).json({
      ok: false,
      message: error instanceof TokenExpiredError ? 'Token has expired' : 'Invalid token',
      errors: []
    });
  }
};

export default jwtValidate;
