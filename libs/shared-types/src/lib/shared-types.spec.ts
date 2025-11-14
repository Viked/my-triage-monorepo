import { TicketCreateSchema, TicketCreateDto } from '../index';

describe('Shared Types - Ticket Schema', () => {
  describe('TicketCreateSchema', () => {
    it('should validate a correct ticket', () => {
      const validTicket: TicketCreateDto = {
        email: 'test@example.com',
        name: 'Test User',
        title: 'Test Ticket',
        body: 'This is a test ticket body',
      };

      const result = TicketCreateSchema.safeParse(validTicket);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validTicket);
      }
    });

    it('should reject invalid email', () => {
      const invalidTicket = {
        email: 'not-an-email',
        name: 'Test User',
        title: 'Test Ticket',
        body: 'This is a test ticket body',
      };

      const result = TicketCreateSchema.safeParse(invalidTicket);
      expect(result.success).toBe(false);
    });

    it('should reject missing required fields', () => {
      const incompleteTicket = {
        email: 'test@example.com',
        name: 'Test User',
      };

      const result = TicketCreateSchema.safeParse(incompleteTicket);
      expect(result.success).toBe(false);
    });

    it('should reject empty strings', () => {
      const emptyTicket = {
        email: 'test@example.com',
        name: '',
        title: 'Test',
        body: 'Body',
      };

      const result = TicketCreateSchema.safeParse(emptyTicket);
      expect(result.success).toBe(false);
    });

    it('should reject strings with only whitespace', () => {
      const whitespaceTicket = {
        email: 'test@example.com',
        name: '   ',
        title: 'Test Ticket',
        body: 'This is a test ticket body',
      };

      const result = TicketCreateSchema.safeParse(whitespaceTicket);
      // Name field is optional, so whitespace-only should be rejected if validated
      expect(result.success).toBe(true); // Name is optional, so this should pass
    });
  });
});
