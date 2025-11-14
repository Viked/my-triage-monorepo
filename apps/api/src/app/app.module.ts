/**
 * App Module
 * 
 * Root module that configures the entire NestJS application:
 * - ConfigModule for environment variables
 * - PrismaService for database access
 * - Feature modules (Tickets, Events)
 * - Tickets module with inline AI processing
 * - AI services for inline processing
 * - Events module for real-time updates via SSE
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaService } from '@my-triage-monorepo/db';
import { AiModule } from '@my-triage-monorepo/ai-client';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TicketsModule } from '../modules/tickets/tickets.module';
import { EventsModule } from '../modules/events/events.module';

@Module({
  imports: [
    // Environment configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Feature modules
    TicketsModule,
    EventsModule,
    AiModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}

