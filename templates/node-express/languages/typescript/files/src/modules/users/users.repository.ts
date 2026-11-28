import { randomUUID } from 'node:crypto';
import { NotFoundError } from '../../shared/errors/AppError.js';
import type { CreateUserInput, User } from './users.schema.js';

const users = new Map<string, User>();

export const usersRepository = {
  async create(input: CreateUserInput): Promise<User> {
    const user: User = {
      id: randomUUID(),
      name: input.name,
      email: input.email,
      createdAt: new Date().toISOString(),
    };
    users.set(user.id, user);
    return user;
  },

  async findById(id: string): Promise<User> {
    const user = users.get(id);
    if (!user) throw new NotFoundError('User');
    return user;
  },

  async list(): Promise<User[]> {
    return [...users.values()];
  },
};
