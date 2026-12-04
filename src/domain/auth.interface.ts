import type { PublicUser } from './user.interface';

export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthData {
  user: PublicUser;
  token: string;
}
