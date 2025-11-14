/**
 * Prisma Service for NestJS
 * 
 * This is an Injectable NestJS service that extends PrismaClient.
 * It implements the OnModuleInit and OnModuleDestroy lifecycle hooks
 * to properly connect and disconnect from the database.
 * 
 * Usage in NestJS:
 * ```typescript
 * @Module({
 *   providers: [PrismaService],
 *   exports: [PrismaService],
 * })
 * export class DbModule {}
 * ```
 */

import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit() {
    await this.$connect();
    console.log('✓ Database connected');
  }

  async onModuleDestroy() {
    await this.$disconnect();
    console.log('✓ Database disconnected');
  }
}
