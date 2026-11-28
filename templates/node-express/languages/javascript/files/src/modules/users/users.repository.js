import { randomUUID } from 'node:crypto';
import { NotFoundError } from '../../shared/errors/AppError.js';

const users = new Map();

export const usersRepository = {
  async create({ name, email }) {
    const user = { id: randomUUID(), name, email, createdAt: new Date().toISOString() };
    users.set(user.id, user);
    return user;
  },

  async findById(id) {
    const user = users.get(id);
    if (!user) throw new NotFoundError('User');
    return user;
  },

  async list() {
    return [...users.values()];
  },
};
