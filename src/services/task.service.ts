import type { Task, TaskStatus } from '@prisma/client';
import type { CreateTaskDto, TaskFilters, UpdateTaskDto } from '../domain/task.interface';
import { AppError } from '../middlewares/errorHandler';
import taskRepository from '../models/task.repository';

const ensureTaskExists = async (id: number, userId: number): Promise<Task> => {
  const task = await taskRepository.findByIdAndUser(id, userId);
  if (!task) {
    throw new AppError('Task not found', 404);
  }
  return task;
};

const taskService = {
  list(userId: number, filters: TaskFilters): Promise<Task[]> {
    return taskRepository.findAllByUser(userId, filters);
  },

  get(id: number, userId: number): Promise<Task> {
    return ensureTaskExists(id, userId);
  },

  create(userId: number, data: CreateTaskDto): Promise<Task> {
    return taskRepository.create(userId, data);
  },

  async update(id: number, userId: number, data: UpdateTaskDto): Promise<Task> {
    await ensureTaskExists(id, userId);
    if (Object.values(data).every((value) => value === undefined)) {
      throw new AppError('At least one field must be provided', 400);
    }
    return taskRepository.update(id, userId, data);
  },

  async updateStatus(id: number, userId: number, status: TaskStatus): Promise<Task> {
    await ensureTaskExists(id, userId);
    return taskRepository.updateStatus(id, userId, status);
  },

  async delete(id: number, userId: number): Promise<void> {
    await ensureTaskExists(id, userId);
    await taskRepository.delete(id, userId);
  }
};

export default taskService;
