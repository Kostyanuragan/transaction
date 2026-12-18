import { ConfigService } from '@nestjs/config';
import { DataSourceOptions } from 'typeorm';
import migrations from './migrations';
import { TransactionEntity } from '../transaction/entities/transaction.entity';
export const databaseOptions = (config: ConfigService): DataSourceOptions => ({
  type: 'postgres',
  host: config.get('DB_HOST'),
  port: Number(config.get('DB_PORT')),
  username: config.get('DB_USERNAME'),
  password: config.get('DB_PASSWORD'),
  database: config.get('DB_DATABASE'),
  logging: config.get('DB_LOGGING') === 'true',
  migrationsRun: config.get('DB_MIGRATIONS_RUN') === 'true',
  migrationsTableName: config.get('DB_MIGRATIONS_TABLE_NAME'),
  entities: [TransactionEntity],
  migrations,
  synchronize: false,
  uuidExtension: 'pgcrypto',
});
