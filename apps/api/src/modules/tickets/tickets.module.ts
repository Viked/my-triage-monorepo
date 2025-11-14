/**
 * Tickets Module
 * 
 * Configures the tickets feature module with:
 * - TicketsController for HTTP endpoints
 * - TicketsService for business logic
 * - AI services for inline triage processing
 * - Prisma for database access
 */

import { Module } from '@nestjs/common';
import { TicketsController } from './tickets.controller';
import { TicketsService } from './tickets.service';
import { PrismaService } from '@my-triage-monorepo/db';
import { AiModule } from '@my-triage-monorepo/ai-client';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [AiModule, EventsModule],
  controllers: [TicketsController],
  providers: [TicketsService, PrismaService],
  exports: [TicketsService],
})
export class TicketsModule {}
