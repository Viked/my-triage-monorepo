/**
 * Ticket Validation Schemas
 * 
 * This file contains Zod schemas for ticket validation.
 * These schemas are used on both the frontend (React Hook Form)
 * and backend (NestJS validation pipes) to ensure end-to-end type safety.
 * 
 * Benefits:
 * - Single source of truth for validation rules
 * - Automatic TypeScript type inference
 * - Consistent validation across frontend and backend
 * - No type mismatches between client and server
 */

import { z } from 'zod';

/**
 * Schema for creating a new ticket
 * Used in: Frontend form validation, Backend DTO validation
 */
export const TicketCreateSchema = z.object({
  title: z
    .string()
    .min(5, { message: 'Title must be at least 5 characters.' })
    .max(200, { message: 'Title must not exceed 200 characters.' }),
  body: z
    .string()
    .min(20, { message: 'Body must be at least 20 characters.' })
    .max(5000, { message: 'Body must not exceed 5000 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  name: z.string().min(1, { message: 'Name is required.' }).optional(),
});

/**
 * Inferred TypeScript type from the schema
 * Use this type in both frontend and backend for consistency
 */
export type TicketCreateDto = z.infer<typeof TicketCreateSchema>;

/**
 * Schema for updating ticket status
 */
export const TicketUpdateStatusSchema = z.object({
  status: z.enum(['PENDING_TRIAGE', 'OPEN', 'IN_PROGRESS', 'CLOSED']),
});

export type TicketUpdateStatusDto = z.infer<typeof TicketUpdateStatusSchema>;

/**
 * Schema for AI triage response
 */
export const TriageResultSchema = z.object({
  summary: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  category: z.enum(['BUG_REPORT', 'FEATURE_REQUEST', 'BILLING_ISSUE', 'GENERAL_QUERY', 'SECURITY']).optional(),
  classificationConfidence: z.number().min(0).max(1).optional(),
  classificationModel: z.string().optional(),
  summarizationModel: z.string().optional(),
});

export type TriageResultDto = z.infer<typeof TriageResultSchema>;
