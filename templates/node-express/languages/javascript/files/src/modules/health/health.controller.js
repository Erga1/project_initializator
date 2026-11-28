import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { healthService } from './health.service.js';

export const healthController = {
  status: asyncHandler(async (_request, response) => {
    response.json(healthService.getStatus());
  }),
  liveness: asyncHandler(async (_request, response) => {
    response.json(healthService.getLiveness());
  }),
  readiness: asyncHandler(async (_request, response) => {
    response.json(healthService.getReadiness());
  }),
};
