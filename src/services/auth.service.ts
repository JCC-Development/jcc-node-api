import bcrypt from 'bcryptjs';
import type { AuthData, CreateUserDto, LoginDto } from '../domain/auth.interface';
import { AppError } from '../middlewares/errorHandler';
import { generateJwt } from '../helpers/jwt';
import userRepository from '../models/user.repository';

const authService = {
  async register(data: CreateUserDto): Promise<AuthData> {
    const password = await bcrypt.hash(data.password, 10);
    const user = await userRepository.create({ ...data, password });
    return {
      user,
      token: await generateJwt({ id: user.id, email: user.email })
    };
  },

  async login(data: LoginDto): Promise<AuthData> {
    const userWithPassword = await userRepository.findByEmail(data.email);
    const passwordMatches = userWithPassword
      ? await bcrypt.compare(data.password, userWithPassword.password)
      : false;

    if (!userWithPassword || !passwordMatches) {
      throw new AppError('Invalid email or password', 401);
    }

    const user = {
      id: userWithPassword.id,
      name: userWithPassword.name,
      email: userWithPassword.email,
      createdAt: userWithPassword.createdAt,
      updatedAt: userWithPassword.updatedAt
    };
    return {
      user,
      token: await generateJwt({ id: user.id, email: user.email })
    };
  },

  async renew(userId: number): Promise<AuthData> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return {
      user,
      token: await generateJwt({ id: user.id, email: user.email })
    };
  }
};

export default authService;
