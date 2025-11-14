/**
 * Bootstrap the NestJS application
 * 
 * Configures:
 * - Global prefix for all routes
 * - CORS for frontend access
 * - Port configuration from environment
 */

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const globalPrefix = 'api';
  const port = process.env['PORT'] || 3000;

  // Enable CORS for frontend
  app.enableCors({
    origin: process.env['FRONTEND_URL'] || 'http://localhost:4200',
    credentials: true,
  });

  app.setGlobalPrefix(globalPrefix);

  await app.listen(port);

  Logger.log(
    `🚀 Application is running on: http://localhost:${port}/${globalPrefix}`
  );
  Logger.log(`📊 SSE endpoint: http://localhost:${port}/${globalPrefix}/events/stream`);
}

bootstrap();

