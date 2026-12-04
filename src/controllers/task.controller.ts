import { TaskPriority, TaskStatus } from '@prisma/client';
import type { RequestHandler } from 'express';
import type { ApiResponse } from '../domain/api.interface';
import type { CreateTaskDto, TaskFilters, UpdateTaskDto } from '../domain/task.interface';
import asyncHandler from '../helpers/asyncHandler';
import taskService from '../services/task.service';

const toTaskFilters = (status: unknown, priority: unknown): TaskFilters => {
  const filters: TaskFilters = {};
  if (typeof status === 'string' && Object.values(TaskStatus).includes(status as TaskStatus)) {
    filters.status = status as TaskStatus;
  }
  if (typeof priority === 'string' && Object.values(TaskPriority).includes(priority as TaskPriority)) {
    filters.priority = priority as TaskPriority;
  }
  return filters;
};

const list: RequestHandler = asyncHandler(async (req, res) => {
  const data = await taskService.list(
    req.user.id,
    toTaskFilters(req.query.status, req.query.priority)
  );
  res.json({ ok: true, message: 'Tasks retrieved', data } satisfies ApiResponse<typeof data>);
});

const get: RequestHandler = asyncHandler(async (req, res) => {
  const data = await taskService.get(Number(req.params.id), req.user.id);
  res.json({ ok: true, message: 'Task retrieved', data } satisfies ApiResponse<typeof data>);
});

const create: RequestHandler = asyncHandler(async (req, res) => {
  const data = await taskService.create(req.user.id, req.body as CreateTaskDto);
  res.status(201).json({ ok: true, message: 'Task created', data } satisfies ApiResponse<typeof data>);
});

const update: RequestHandler = asyncHandler(async (req, res) => {
  const data = await taskService.update(
    Number(req.params.id),
    req.user.id,
    req.body as UpdateTaskDto
  );
  res.json({ ok: true, message: 'Task updated', data } satisfies ApiResponse<typeof data>);
});

const updateStatus: RequestHandler = asyncHandler(async (req, res) => {
  const data = await taskService.updateStatus(
    Number(req.params.id),
    req.user.id,
    req.body.status as TaskStatus
  );
  res.json({ ok: true, message: 'Task status updated', data } satisfies ApiResponse<typeof data>);
});

const remove: RequestHandler = asyncHandler(async (req, res) => {
  await taskService.delete(Number(req.params.id), req.user.id);
  res.json({ ok: true, message: 'Task deleted', data: null } satisfies ApiResponse<null>);
});

export default { list, get, create, update, updateStatus, remove };
