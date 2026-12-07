import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import express from 'express';
import { ModuloAplicacion } from './app.module';
import { FiltroExcepcionesHttp } from './common/filters/filtro-excepciones-http';

let servidorCache: express.Express | undefined;

async function arrancarServidor(): Promise<express.Express> {
  if (servidorCache) {
    return servidorCache;
  }

  const expressApp = express();
  const app = await NestFactory.create(
    ModuloAplicacion,
    new ExpressAdapter(expressApp),
    { logger: ['error', 'warn', 'log'] },
  );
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
  await app.init();

  servidorCache = expressApp;
  return expressApp;
}

export default async function manejador(req: Request, res: Response) {
  const servidor = await arrancarServidor();
  servidor(req, res);
}
