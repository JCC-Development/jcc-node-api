import jwt from 'jsonwebtoken';
import type { IJwtPayload } from '../domain/user.interface';
import { config } from '../config/config';

const getJwtSeed = (): string => {
  if (!config.jwtSeed) {
    throw new Error('SECRET_JWT_SEED is not configured');
  }
  return config.jwtSeed;
};

export const generateJwt = (payload: IJwtPayload): Promise<string> =>
  new Promise((resolve, reject) => {
    jwt.sign(payload, getJwtSeed(), { expiresIn: '2h' }, (error, token) => {
      if (error) {
        reject(error);
        return;
      }
      if (!token) {
        reject(new Error('JWT generation returned an empty token'));
        return;
      }
      resolve(token);
    });
  });

export const verifyJwt = (token: string): IJwtPayload => {
  const payload = jwt.verify(token, getJwtSeed());
  if (typeof payload === 'string' || typeof payload.id !== 'number' || typeof payload.email !== 'string') {
    throw new Error('Invalid JWT payload');
  }
  return { id: payload.id, email: payload.email };
};
