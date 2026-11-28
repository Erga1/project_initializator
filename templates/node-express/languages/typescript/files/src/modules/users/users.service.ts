import { AppError } from '../../shared/errors/AppError.js';
import { usersRepository } from './users.repository.js';
import type { CreateUserInput, User } from './users.schema.js';

export const usersService = {
  async create(input: CreateUserInput): Promise<User> {
    const existing = (await usersRepository.list()).find((user) => user.email === input.email);
    if (existing) throw new AppError(409, 'A user with this email already exists', 'EMAIL_TAKEN');
    return usersRepository.create(input);
  },

  async getById(id: string): Promise<User> {
    return usersRepository.findById(id);
  },
};
