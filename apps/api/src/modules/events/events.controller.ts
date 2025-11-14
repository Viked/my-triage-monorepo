/**
 * Events Controller
 * 
 * Provides Server-Sent Events (SSE) endpoint for real-time updates.
 * Clients connect to this endpoint and receive live notifications
 * when tickets are triaged or updated.
 * 
 * Endpoint: GET /events
 */

import { Controller, Sse, MessageEvent } from '@nestjs/common';
import { Observable } from 'rxjs';
import { EventsService } from './events.service';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  /**
   * Server-Sent Events endpoint
   * Clients connect here to receive real-time ticket updates
   * 
   * Usage from frontend:
   * ```typescript
   * const eventSource = new EventSource('/api/events');
   * eventSource.onmessage = (event) => {
   *   const ticket = JSON.parse(event.data);
   *   // Update UI with new ticket data
   * };
   * ```
   */
  @Sse('stream')
  events(): Observable<MessageEvent> {
    return this.eventsService.getEventStream();
  }
}
