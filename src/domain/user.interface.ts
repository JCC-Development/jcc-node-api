import type { User } from '@prisma/client';

export type PublicUser = Omit<User, 'password'>;

export interface IJwtPayload {
  id: number;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      user: IJwtPayload;
    }
  }
}
