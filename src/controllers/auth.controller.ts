import type { RequestHandler } from 'express';
import type { ApiResponse } from '../domain/api.interface';
import type { AuthData, CreateUserDto, LoginDto } from '../domain/auth.interface';
import asyncHandler from '../helpers/asyncHandler';
import authService from '../services/auth.service';

const register: RequestHandler = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body as CreateUserDto);
  res.status(201).json({ ok: true, message: 'Account created', data } satisfies ApiResponse<AuthData>);
});

const login: RequestHandler = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body as LoginDto);
  res.json({ ok: true, message: 'Login successful', data } satisfies ApiResponse<AuthData>);
});

const renew: RequestHandler = asyncHandler(async (req, res) => {
  const data = await authService.renew(req.user.id);
  res.json({ ok: true, message: 'Token renewed', data } satisfies ApiResponse<AuthData>);
});

export default { register, login, renew };
