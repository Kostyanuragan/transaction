import {
  IsEnum,
  IsNotEmpty,
  IsPort,
  IsIn,
  validateSync,
} from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { Environment } from './types/configurations.enums';
export class ApplicationConfig {
  @IsNotEmpty() KAFKA_CLIENT_ID: string;
  @IsNotEmpty() KAFKA_CONSUMER_GROUP_ID: string;
  @IsNotEmpty() KAFKA_CLIENT_BROKERS: string;
  @IsEnum(Environment) NODE_ENV: string;
  @IsPort() HTTP_PORT: string;
  @IsPort() DB_PORT: string;
  @IsIn(['postgres']) DB_TYPE: string;
  @IsNotEmpty() SERVICE_NAME: string;
  @IsNotEmpty() HTTP_PREFIX: string;
  @IsNotEmpty() HTTP_VERSION: string;
  @IsNotEmpty() HTTP_HOST: string;
  @IsNotEmpty() DB_HOST: string;
  @IsNotEmpty() DB_DATABASE: string;
  @IsNotEmpty() DB_USERNAME: string;
  @IsNotEmpty() DB_PASSWORD: string;
}
export function validate(env: Record<string, unknown>) {
  const errors = validateSync(plainToInstance(ApplicationConfig, env));
  if (errors.length)
    throw new Error(
      'Invalid settings: ' + errors.map((e) => e.property).join(', '),
    );

  return env;
}
