import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { usersService } from './users.service.js';

export const usersController = {
  create: asyncHandler(async (request, response) => {
    const user = await usersService.create(request.body);
    response.status(201).json(user);
  }),

  getById: asyncHandler(async (request, response) => {
    const user = await usersService.getById(request.params.id);
    response.json(user);
  }),
};
