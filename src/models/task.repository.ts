import type { Prisma, Task } from '@prisma/client';
import type { CreateTaskDto, TaskFilters, UpdateTaskDto } from '../domain/task.interface';
import { prisma } from '../database/prisma';

const taskRepository = {
  findAllByUser(userId: number, filters: TaskFilters): Promise<Task[]> {
    const where: Prisma.TaskWhereInput = {
      userId,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.priority ? { priority: filters.priority } : {})
    };

    return prisma.task.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });
  },

  findByIdAndUser(id: number, userId: number): Promise<Task | null> {
    return prisma.task.findFirst({
      where: { id, userId }
    });
  },

  create(userId: number, data: CreateTaskDto): Promise<Task> {
    return prisma.task.create({
      data: {
        userId,
        title: data.title,
        description: data.description ?? null,
        status: data.status,
        priority: data.priority,
        dueDate: data.dueDate ? new Date(data.dueDate) : null
      }
    });
  },

  update(id: number, userId: number, data: UpdateTaskDto): Promise<Task> {
    return prisma.task.update({
      where: { id, userId },
      data: {
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        dueDate: data.dueDate === undefined ? undefined : data.dueDate === null ? null : new Date(data.dueDate)
      }
    });
  },

  updateStatus(id: number, userId: number, status: Task['status']): Promise<Task> {
    return prisma.task.update({
      where: { id, userId },
      data: { status }
    });
  },

  delete(id: number, userId: number): Promise<Task> {
    return prisma.task.delete({
      where: { id, userId }
    });
  }
};

export default taskRepository;
