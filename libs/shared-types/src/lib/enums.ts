/**
 * Shared Enums
 * 
 * These enums mirror the Prisma schema enums and are used for
 * type-safe validation and type inference across the monorepo.
 */

export const TicketStatus = {
  PENDING_TRIAGE: 'PENDING_TRIAGE',
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  CLOSED: 'CLOSED',
} as const;

export type TicketStatus = (typeof TicketStatus)[keyof typeof TicketStatus];

export const TicketPriority = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
} as const;

export type TicketPriority = (typeof TicketPriority)[keyof typeof TicketPriority];

export const TicketCategory = {
  BUG_REPORT: 'BUG_REPORT',
  FEATURE_REQUEST: 'FEATURE_REQUEST',
  BILLING_ISSUE: 'BILLING_ISSUE',
  GENERAL_QUERY: 'GENERAL_QUERY',
  SECURITY: 'SECURITY',
} as const;

export type TicketCategory = (typeof TicketCategory)[keyof typeof TicketCategory];
