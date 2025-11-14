'use client';

import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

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
    priority?: string;
    category?: string;
    classificationConfidence?: number;
    summary?: string;
  } | null;
}

interface TicketListProps {
  tickets: Ticket[];
}

type SortOption = 'newest' | 'priority' | 'category';

const statusColors = {
  OPEN: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  PENDING_TRIAGE: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  RESOLVED: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  CLOSED: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
};

const priorityColors = {
  LOW: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  MEDIUM: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  HIGH: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
  URGENT: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
};

const categoryColors = {
  BUG_REPORT: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
  FEATURE_REQUEST: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300',
  BILLING_ISSUE: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
  SECURITY: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  GENERAL_QUERY: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

const categoryLabels = {
  BUG_REPORT: 'Bug Report',
  FEATURE_REQUEST: 'Feature Request',
  BILLING_ISSUE: 'Billing',
  SECURITY: 'Security',
  GENERAL_QUERY: 'General',
};

const priorityOrder = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

export function TicketList({ tickets }: TicketListProps) {
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const sortedTickets = useMemo(() => {
    const sorted = [...tickets];

    switch (sortBy) {
      case 'priority':
        return sorted.sort((a, b) => {
          const aPriority = a.triageResult?.priority || 'LOW';
          const bPriority = b.triageResult?.priority || 'LOW';
          return (priorityOrder[aPriority as keyof typeof priorityOrder] || 3) - 
                 (priorityOrder[bPriority as keyof typeof priorityOrder] || 3);
        });
      case 'category':
        return sorted.sort((a, b) => {
          const aCategory = a.triageResult?.category || 'GENERAL_QUERY';
          const bCategory = b.triageResult?.category || 'GENERAL_QUERY';
          return aCategory.localeCompare(bCategory);
        });
      case 'newest':
      default:
        return sorted.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
  }, [tickets, sortBy]);

  if (tickets.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Tickets</CardTitle>
          <CardDescription>No tickets found</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground py-8">
            Submit your first ticket to get started
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Recent Tickets</CardTitle>
            <CardDescription>
              {tickets.length} ticket{tickets.length !== 1 ? 's' : ''} total
            </CardDescription>
          </div>
          <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="priority">Priority</SelectItem>
              <SelectItem value="category">Category</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedTickets.map((ticket) => {
            const priority = ticket.triageResult?.priority;
            const category = ticket.triageResult?.category;
            
            return (
              <div
                key={ticket.id}
                className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg truncate">
                      {ticket.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {ticket.body}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          statusColors[ticket.status as keyof typeof statusColors] || statusColors.OPEN
                        }`}
                      >
                        {ticket.status.replace('_', ' ')}
                      </span>
                      
                      {priority && (
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            priorityColors[priority as keyof typeof priorityColors]
                          }`}
                        >
                          {priority}
                        </span>
                      )}
                      
                      {category && (
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            categoryColors[category as keyof typeof categoryColors]
                          }`}
                        >
                          {categoryLabels[category as keyof typeof categoryLabels]}
                        </span>
                      )}
                    </div>

                    {ticket.triageResult?.summary && (
                      <div className="mt-3 p-3 bg-muted/50 rounded-md border">
                        <p className="text-sm font-medium mb-1">AI Summary</p>
                        <p className="text-sm text-muted-foreground">
                          {ticket.triageResult.summary}
                        </p>
                        {ticket.triageResult.classificationConfidence && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Confidence:{' '}
                            {(ticket.triageResult.classificationConfidence * 100).toFixed(1)}%
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="text-right text-sm text-muted-foreground whitespace-nowrap">
                    <p>{format(new Date(ticket.createdAt), 'MMM d, yyyy')}</p>
                    <p>{format(new Date(ticket.createdAt), 'h:mm a')}</p>
                    <p className="text-xs mt-1">{ticket.submitter.email}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
