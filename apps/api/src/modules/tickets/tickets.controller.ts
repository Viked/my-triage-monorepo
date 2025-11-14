/**
 * Tickets Controller
 * 
 * Handles HTTP requests for ticket management:
 * - POST /tickets - Create a new ticket and enqueue for triage
 * - GET /tickets - List all tickets with optional filtering
 * - GET /tickets/:id - Get a specific ticket by ID
 */

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import {
  TicketCreateSchema,
  TicketCreateDto,
} from '@my-triage-monorepo/shared-types';

@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  /**
   * Create a new ticket
   * Returns 202 Accepted immediately while triage happens asynchronously
   */
  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  async create(
    @Body(new ZodValidationPipe(TicketCreateSchema)) createTicketDto: TicketCreateDto
  ) {
    return this.ticketsService.create(createTicketDto);
  }

  /**
   * List all tickets with optional status filter
   */
  @Get()
  async findAll(@Query('status') status?: string) {
    return this.ticketsService.findAll(status);
  }

  /**
   * Get a specific ticket by ID
   */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.ticketsService.findOne(id);
  }
}
