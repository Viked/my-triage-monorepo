'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { TicketForm } from '../../components/dashboard/ticket-form';
import { TicketList } from '../../components/dashboard/ticket-list';
import { useTicketEvents } from '../../hooks/use-ticket-events';
import type { z } from 'zod';
import type { TicketCreateSchema } from '@triage-monorepo/shared-types';

type TicketFormData = z.infer<typeof TicketCreateSchema>;

interface Ticket {
  id: string;
  title: string;
  body: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  submitter: {
    email: string;
    name?: string;
  };
  triageResult?: {
    category?: string;
    priority?: string;
    classificationConfidence?: number;
    summary?: string;
  } | null;
}

export default function DashboardPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { events, isConnected } = useTicketEvents();

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  // Fetch initial tickets
  useEffect(() => {
    async function fetchTickets() {
      try {
        const response = await fetch(`${apiUrl}/api/tickets`);
        if (response.ok) {
          const data = await response.json();
          setTickets(data);
        }
      } catch (error) {
        console.error('Failed to fetch tickets:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchTickets();
  }, [apiUrl]);

  // Handle real-time events
  useEffect(() => {
    if (events.length === 0) return;

    const latestEvent = events[events.length - 1];

    setTickets((prevTickets) => {
      const ticketIndex = prevTickets.findIndex(
        (t) => t.id === latestEvent.ticketId
      );

      if (ticketIndex === -1) {
        // New ticket, refetch to get full data
        fetch(`${apiUrl}/api/tickets/${latestEvent.ticketId}`)
          .then((res) => res.json())
          .then((newTicket) => {
            setTickets((prev) => {
              // Check if ticket already exists before adding
              if (prev.some((t) => t.id === newTicket.id)) {
                return prev;
              }
              return [newTicket, ...prev];
            });
          })
          .catch((error) =>
            console.error('Failed to fetch new ticket:', error)
          );
        return prevTickets;
      }

      // Update existing ticket
      const updatedTickets = [...prevTickets];
      const ticket = updatedTickets[ticketIndex];

      // Update status
      if (latestEvent.status) {
        ticket.status = latestEvent.status;
      }

      // Initialize triageResult if it doesn't exist
      if (!ticket.triageResult) {
        ticket.triageResult = {};
      }

      // Update category and priority from first SSE event (fast)
      if (latestEvent.category) {
        ticket.triageResult.category = latestEvent.category;
      }
      if (latestEvent.priority) {
        ticket.triageResult.priority = latestEvent.priority;
      }
      if (latestEvent.confidence !== undefined) {
        ticket.triageResult.classificationConfidence = latestEvent.confidence;
      }

      // Update summary from second SSE event (slow)
      if (latestEvent.summary) {
        ticket.triageResult.summary = latestEvent.summary;
      }

      return updatedTickets;
    });
  }, [events, apiUrl]);

  const handleSubmitTicket = async (data: TicketFormData) => {
    try {
      const response = await fetch(`${apiUrl}/api/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to submit ticket');
      }

      await response.json();
    } catch (error) {
      console.error('Error submitting ticket:', error);
      throw error;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">AI Ticket Triage Dashboard</h1>
            <div className="flex items-center gap-2">
              <div
                className={`h-2 w-2 rounded-full ${
                  isConnected ? 'bg-green-500' : 'bg-red-500'
                }`}
              />
              <span className="text-sm text-muted-foreground">
                {isConnected ? 'Live' : 'Disconnected'}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <TicketForm onSubmit={handleSubmitTicket} />
          </div>

          <div className="lg:col-span-2">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <p className="text-muted-foreground">Loading tickets...</p>
              </div>
            ) : (
              <TicketList tickets={tickets} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
