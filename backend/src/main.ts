import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { ModuloAplicacion } from './app.module';
import { FiltroExcepcionesHttp } from './common/filters/filtro-excepciones-http';

async function arrancar() {
  const app = await NestFactory.create(ModuloAplicacion);
  const config = app.get(ConfigService);

  app.enableCors({
    origin: config.get<string | string[]>('corsOrigin'),
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new FiltroExcepcionesHttp());

  const puerto = config.get<number>('port') ?? 3001;
  await app.listen(puerto);
}

void arrancar();
