import 'dotenv/config';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { databaseOptions } from '../module/database/database.config';
export default new DataSource({
  ...databaseOptions(new ConfigService()),
  migrationsRun: false,
});
