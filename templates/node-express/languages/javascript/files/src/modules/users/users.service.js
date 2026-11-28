import { AppError } from '../../shared/errors/AppError.js';
import { usersRepository } from './users.repository.js';

export const usersService = {
  async create(input) {
    const existing = (await usersRepository.list()).find((user) => user.email === input.email);
    if (existing) throw new AppError(409, 'A user with this email already exists', 'EMAIL_TAKEN');
    return usersRepository.create(input);
  },

  async getById(id) {
    return usersRepository.findById(id);
  },
};
