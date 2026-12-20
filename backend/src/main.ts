import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ExpressAdapter } from '@nestjs/platform-express';
import express, { Request, Response } from 'express';
import { AppModule } from './app.module';

const server = express();
let isInitialized = false;

async function bootstrap() {
  if (!isInitialized) {
    const app = await NestFactory.create(AppModule, new ExpressAdapter(server));

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );

    app.enableCors({
      origin: true,
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
      allowedHeaders: 'Content-Type, Accept, Authorization',
      credentials: true,
    });

    await app.init();
    isInitialized = true;
  }
  return server;
}

if (!process.env.VERCEL) {
  bootstrap().then((appServer) => {
    const port = process.env.PORT ?? 4000;
    appServer.listen(port, () => {
      console.log(`Backend running on http://localhost:${port}`);
    });
  });
}

export default async function handler(req: Request, res: Response) {
  const appServer = await bootstrap();
  return appServer(req, res);
}
