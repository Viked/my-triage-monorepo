import { Test, TestingModule } from '@nestjs/testing';
import { AiClassificationService } from './classification.service';
import { TicketCategory, TicketPriority } from '@triage-monorepo/db';

describe('AiClassificationService', () => {
  let service: AiClassificationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AiClassificationService],
    }).compile();

    service = module.get<AiClassificationService>(AiClassificationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('classify', () => {
    it('should classify a bug report ticket', async () => {
      const title = 'Login button not working';
      const body = 'When I click the login button, nothing happens. I tried multiple browsers.';
      const text = `${title}\n\n${body}`;

      const result = await service.classify(text);

      expect(result).toHaveProperty('category');
      expect(result).toHaveProperty('priority');
      expect(result).toHaveProperty('confidence');

      expect(Object.values(TicketCategory)).toContain(result.category);
      expect(Object.values(TicketPriority)).toContain(result.priority);
      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    }, 30000); // Increase timeout for AI processing

    it('should classify a billing issue ticket', async () => {
      const title = 'Double charged on my credit card';
      const body = 'I was charged twice for my subscription this month. Need a refund.';
      const text = `${title}\n\n${body}`;

      const result = await service.classify(text);

      expect(result).toHaveProperty('category');
      expect(result).toHaveProperty('priority');
      expect(result).toHaveProperty('confidence');
    }, 30000);

    it('should classify a feature request ticket', async () => {
      const title = 'Add dark mode support';
      const body = 'It would be great to have a dark mode option for the dashboard.';
      const text = `${title}\n\n${body}`;

      const result = await service.classify(text);

      expect(result).toHaveProperty('category');
      expect(result).toHaveProperty('priority');
      expect(result).toHaveProperty('confidence');
    }, 30000);

    it('should handle empty title gracefully', async () => {
      const title = '';
      const body = 'This is a ticket with no title';
      const text = `${title}\n\n${body}`;

      const result = await service.classify(text);

      expect(result).toHaveProperty('category');
      expect(result).toHaveProperty('priority');
      expect(result).toHaveProperty('confidence');
    }, 30000);

    it('should handle short tickets', async () => {
      const title = 'Help';
      const body = 'Need help with app';
      const text = `${title}\n\n${body}`;

      const result = await service.classify(text);

      expect(result).toHaveProperty('category');
      expect(result).toHaveProperty('priority');
      expect(result.confidence).toBeGreaterThanOrEqual(0);
    }, 30000);
  });
});
