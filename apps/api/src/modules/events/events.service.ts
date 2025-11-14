/**
 * Events Service
 * 
 * Manages Server-Sent Events for real-time updates.
 * Uses RxJS Subject to broadcast events to all connected clients.
 * 
 * When a ticket is triaged, the worker calls dispatchTicketUpdate()
 * which pushes the update to all listening clients.
 */

import { Injectable, MessageEvent } from '@nestjs/common';
import { Subject, Observable, map } from 'rxjs';

interface TicketEvent {
  type: string;
  ticket?: unknown;
  timestamp?: string;
  [key: string]: unknown;
}

@Injectable()
export class EventsService {
  private readonly eventSubject = new Subject<TicketEvent>();

  /**
   * Get the event stream for SSE clients
   * Converts the Subject to an Observable of MessageEvent
   */
  getEventStream(): Observable<MessageEvent> {
    return this.eventSubject.asObservable().pipe(
      map((data) => ({
        data: JSON.stringify(data),
      }))
    );
  }

  /**
   * Dispatch a ticket update event to all connected clients
   /**
   * Called when AI triage processing is complete
   * Emits an update to all connected SSE clients
   */
  dispatchTicketUpdate(ticket: unknown) {
    this.eventSubject.next({
      type: 'ticket-update',
      ticket,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Dispatch a generic event to all connected clients
   */
  dispatchEvent(event: TicketEvent) {
    this.eventSubject.next(event);
  }
}
