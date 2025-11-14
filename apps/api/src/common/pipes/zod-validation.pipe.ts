/**
 * Zod Validation Pipe
 * 
 * A custom NestJS pipe that uses Zod schemas for request validation.
 * This allows us to share validation logic between frontend and backend.
 * 
 * Usage:
 * ```typescript
 * @Post()
 * async create(
 *   @Body(new ZodValidationPipe(TicketCreateSchema)) dto: TicketCreateDto
 * ) {
 *   // dto is guaranteed to be valid
 * }
 * ```
 */

import {
  PipeTransform,
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { ZodSchema } from 'zod';

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodSchema) {}

  transform(value: unknown) {
    try {
      const parsedValue = this.schema.parse(value);
      return parsedValue;
    } catch (error) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: (error as { errors?: unknown[] })?.errors || [],
      });
    }
  }
}
