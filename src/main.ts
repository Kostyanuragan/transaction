import { ensureTopics, kafkaOptionsFactory } from './config/kafka/kafka.config';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './module/app.module';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const prefix = config.getOrThrow<string>('HTTP_PREFIX');
  app.setGlobalPrefix(prefix);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: config.getOrThrow<string>('HTTP_VERSION'),
  });
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  const options = new DocumentBuilder()
    .setTitle(config.get('SERVICE_NAME') + ' microservice')
    .setDescription('API Documentation')
    .build();
  SwaggerModule.setup(
    prefix + '/docs',
    app,
    SwaggerModule.createDocument(app, options),
  );
  app.enableShutdownHooks();
  await ensureTopics();
  app.connectMicroservice(kafkaOptionsFactory());
  await app.startAllMicroservices();
  await app.listen(
    Number(config.getOrThrow('HTTP_PORT')),
    config.getOrThrow<string>('HTTP_HOST'),
  );
}
void bootstrap();
