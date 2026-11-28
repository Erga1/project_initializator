import { plainToInstance } from 'class-transformer';
import { IsIn, IsNumber, IsString, Matches, Max, Min, validateSync } from 'class-validator';

export class EnvironmentVariables {
  @IsIn(['development', 'test', 'production'])
  NODE_ENV = 'development';

  @IsNumber()
  @Min(1)
  @Max(65535)
  PORT = 3000;

  @IsString()
  DATABASE_URL!: string;

  @IsString()
  CORS_ORIGIN = 'http://localhost:5173';

  @IsIn(['debug', 'verbose', 'info', 'warn', 'error', 'fatal'])
  LOG_LEVEL = 'info';

  @IsString()
  @Matches(/^[A-Za-z-]+$/, { message: 'REQUEST_ID_HEADER must be an HTTP header name' })
  REQUEST_ID_HEADER = 'X-Request-Id';
}

export function validateEnvironment(config: Record<string, unknown>): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });

  if (errors.length > 0) {
    throw new Error(`Invalid environment configuration: ${errors.toString()}`);
  }
  return validated;
}
