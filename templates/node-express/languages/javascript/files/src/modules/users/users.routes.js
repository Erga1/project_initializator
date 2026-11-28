import { Router } from 'express';
import { validateRequest } from '../../middleware/validateRequest.js';
import { usersController } from './users.controller.js';
import { createUserSchema, getUserSchema } from './users.schema.js';

export const usersRouter = Router();

usersRouter.post('/', validateRequest(createUserSchema), usersController.create);
usersRouter.get('/:id', validateRequest(getUserSchema), usersController.getById);
