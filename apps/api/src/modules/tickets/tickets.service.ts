/**
 * Tickets Service
 * 
 * Business logic for ticket management:
 * - Create tickets and process AI triage (sync for demo portability)
 * - Retrieve tickets from the database
 * - Handle user lookup/creation
 */

import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService, TicketStatus } from '@my-triage-monorepo/db';
import { TicketCreateDto } from '@my-triage-monorepo/shared-types';
import { AiClassificationService, AiSummarizationService } from '@my-triage-monorepo/ai-client';
import { EventsService } from '../events/events.service';

@Injectable()
export class TicketsService {
  private readonly logger = new Logger(TicketsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly classificationService: AiClassificationService,
    private readonly summarizationService: AiSummarizationService,
    private readonly eventsService: EventsService
  ) {}

  /**
   * Create a new ticket and process AI triage inline (for demo portability)
   */
  async create(createTicketDto: TicketCreateDto) {
    // Step 1: Find or create user
    let user = await this.prisma.user.findUnique({
      where: { email: createTicketDto.email },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email: createTicketDto.email,
          name: createTicketDto.name,
        },
      });
      this.logger.log(`Created new user: ${user.email}`);
    }

    // Step 2: Create ticket with PENDING_TRIAGE status
    const ticket = await this.prisma.ticket.create({
      data: {
        title: createTicketDto.title,
        body: createTicketDto.body,
        submitterId: user.id,
        status: 'PENDING_TRIAGE',
      },
      include: {
        submitter: true,
        triageResult: true,
      },
    });

    this.logger.log(`Created ticket ${ticket.id}: "${ticket.title}"`);

    // Step 3: Process AI triage in background (non-blocking)
    this.processTriageAsync(ticket.id, ticket.title, ticket.body);

    // Step 4: Return immediately
    return {
      id: ticket.id,
      status: ticket.status,
      message: 'Ticket created and queued for triage',
      ticket,
    };
  }

  /**
   * Process AI triage asynchronously (fire and forget)
   */
  private async processTriageAsync(ticketId: string, title: string, body: string) {
    try {
      this.logger.log(`Starting AI triage for ticket ${ticketId}`);

      // Run classification (fast, local model)
      const classification = await this.classificationService.classify(
        `${title} ${body}`
      );

      this.logger.log(
        `Classification complete for ${ticketId}: ${classification.category}/${classification.priority} (${classification.confidence})`
      );

      // Update ticket status
      await this.prisma.ticket.update({
        where: { id: ticketId },
        data: { status: 'OPEN' },
      });

      // Save classification results immediately (without summary)
      await this.prisma.triageResult.create({
        data: {
          ticketId,
          summary: null,
          priority: classification.priority as any,
          category: classification.category as any,
          classificationConfidence: classification.confidence,
          classificationModel: 'distilbert-base-uncased-mnli',
          summarizationModel: null,
        },
      });

      // Send SSE event with classification results immediately
      this.eventsService.dispatchEvent({
        type: 'ticket-update',
        ticketId,
        status: 'OPEN',
        category: classification.category,
        priority: classification.priority,
        confidence: classification.confidence,
      });

      // Run summarization (slower, can take 2-8 seconds)
      let summary: string | undefined;
      try {
        summary = await this.summarizationService.summarize(title, body);
        this.logger.log(`Summarization complete for ${ticketId}`);
      } catch (error) {
        const err = error as Error;
        this.logger.warn(`Summarization failed for ${ticketId}: ${err.message}`);
        summary = undefined;
      }

      // Update triage results with summary
      await this.prisma.triageResult.update({
        where: { ticketId },
        data: {
          summary,
          summarizationModel: summary ? 'distilbart-cnn-12-6' : null,
        },
      });

      this.logger.log(`Triage complete for ticket ${ticketId}`);

      // Send final SSE event with summary
      this.eventsService.dispatchEvent({
        type: 'ticket-update',
        ticketId,
        summary,
      });
    } catch (error) {
      this.logger.error(`Triage failed for ${ticketId}:`, error);
    }
  }

  /**
   * Find all tickets, optionally filtered by status
   */
  async findAll(status?: string) {
    const where = status ? { status: status as TicketStatus } : {};

    const tickets = await this.prisma.ticket.findMany({
      where,
      include: {
        submitter: true,
        triageResult: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return tickets;
  }

  /**
   * Find a specific ticket by ID
   */
  async findOne(id: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      include: {
        submitter: true,
        triageResult: true,
      },
    });

    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${id} not found`);
    }

    return ticket;
  }
}
