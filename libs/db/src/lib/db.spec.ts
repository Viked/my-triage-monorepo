import { PrismaService } from './prisma.service';

describe('Database Library', () => {
  describe('PrismaService', () => {
    it('should be defined', () => {
      const service = new PrismaService();
      expect(service).toBeDefined();
    });

    it('should have required database models', () => {
      const service = new PrismaService();
      expect(service.user).toBeDefined();
      expect(service.ticket).toBeDefined();
      expect(service.triageResult).toBeDefined();
    });

    it('should extend PrismaClient', () => {
      const service = new PrismaService();
      expect(service.$connect).toBeDefined();
      expect(service.$disconnect).toBeDefined();
      expect(service.$transaction).toBeDefined();
    });
  });
});
