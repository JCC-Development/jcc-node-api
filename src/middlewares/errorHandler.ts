import { Prisma } from '@prisma/client';
import type { ErrorRequestHandler } from 'express';

export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly errors: unknown[] = []
  ) {
    super(message);
    this.name = 'AppError';
  }
}

const errorHandler: ErrorRequestHandler = (error: unknown, req, res, next): void => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (
    error instanceof SyntaxError &&
    'type' in error &&
    error.type === 'entity.parse.failed'
  ) {
    res.status(400).json({
      ok: false,
      message: 'Malformed JSON request',
      errors: []
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      res.status(409).json({
        ok: false,
        message: 'A record with this value already exists',
        errors: error.meta?.target ? [error.meta.target] : []
      });
      return;
    }
    if (error.code === 'P2025') {
      res.status(404).json({ ok: false, message: 'Record not found', errors: [] });
      return;
    }
    if (error.code === 'P2003') {
      res.status(400).json({ ok: false, message: 'Related record does not exist', errors: [] });
      return;
    }
  }

  const appError = error instanceof AppError ? error : undefined;
  const statusCode = appError?.statusCode ?? 500;
  const message = appError?.message ?? 'Internal server error';
  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    ok: false,
    message,
    errors: appError?.errors ?? []
  });
};

export default errorHandler;
