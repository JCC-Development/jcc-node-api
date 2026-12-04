import { Prisma } from '@prisma/client';
import type { PublicUser } from '../domain/user.interface';
import { prisma } from '../database/prisma';

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.UserSelect;

const userRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email }
    });
  },

  findById(id: number): Promise<PublicUser | null> {
    return prisma.user.findUnique({
      where: { id },
      select: publicUserSelect
    });
  },

  create(data: { name: string; email: string; password: string }): Promise<PublicUser> {
    return prisma.user.create({
      data,
      select: publicUserSelect
    });
  }
};

export default userRepository;
