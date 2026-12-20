import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import type { Request, Response } from 'express';

let cachedServer: (req: Request, res: Response) => void;

async function bootstrapServer() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  app.enableCors({
    origin: [
      'http://localhost:3000',
      'https://vercel.app',
      process.env.FRONTEND_URL || '',
    ].filter(Boolean),
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  await app.init();
  return app.getHttpAdapter().getInstance();
}

// Local development server
if (!process.env.VERCEL) {
  bootstrapServer().then((server) => {
    const port = process.env.PORT ?? 4000;
    server.listen(port, () => {
      console.log(`Backend running on http://localhost:${port}`);
    });
  });
}

// Vercel serverless handler
export default async function handler(req: Request, res: Response) {
  if (!cachedServer) {
    cachedServer = await bootstrapServer();
  }
  return cachedServer(req, res);
}
