import { Router } from 'express';
import { prisma } from '../database/prisma';
import type { ApiResponse } from '../domain/api.interface';
import asyncHandler from '../helpers/asyncHandler';
import apiKeyValidate from '../middlewares/apiKeyValidate';
import authRoutes from './auth.routes';
import taskRoutes from './task.routes';

const router = Router();

router.use(apiKeyValidate);

router.get(
  '/health',
  asyncHandler(async (req, res) => {
    await prisma.$queryRaw`SELECT 1`;
    const data = { status: 'healthy', database: 'connected' };
    res.json({
      ok: true,
      message: 'API and database are healthy',
      data
    } satisfies ApiResponse<typeof data>);
  })
);

router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);

export default router;
