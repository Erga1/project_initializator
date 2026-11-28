import { z } from 'zod';

export const createUserSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(120),
    email: z.email().max(255),
  }),
  params: z.object({}),
});

export const getUserSchema = z.object({
  body: z.object({}),
  params: z.object({
    id: z.uuid(),
  }),
});

export type CreateUserInput = z.infer<typeof createUserSchema>['body'];
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}
