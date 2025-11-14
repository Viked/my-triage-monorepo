import { Test, TestingModule } from '@nestjs/testing';
import { TicketsService } from '../../../../src/modules/tickets/tickets.service';
import { PrismaService, TicketStatus, TicketPriority, TicketCategory } from '@triage-monorepo/db';
import { AiClassificationService, AiSummarizationService } from '@triage-monorepo/ai-client';
import { EventsService } from '../../../../src/modules/events/events.service';

// Mock Transformers.js to avoid localStorage issues in tests
jest.mock('@huggingface/transformers', () => ({
  pipeline: jest.fn(),
}));

describe('TicketsService', () => {
  let service: TicketsService;
  let prismaService: PrismaService;
  let aiClassificationService: AiClassificationService;
  let eventsService: EventsService;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      upsert: jest.fn(),
    },
    ticket: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    triageResult: {
      create: jest.fn(),
    },
  };

  const mockAiClassificationService = {
    classify: jest.fn(),
  };

  const mockAiSummarizationService = {
    summarize: jest.fn(),
  };

  const mockEventsService = {
    emitTicketUpdate: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TicketsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: AiClassificationService,
          useValue: mockAiClassificationService,
        },
        {
          provide: AiSummarizationService,
          useValue: mockAiSummarizationService,
        },
        {
          provide: EventsService,
          useValue: mockEventsService,
        },
      ],
    }).compile();

    service = module.get<TicketsService>(TicketsService);
    prismaService = module.get<PrismaService>(PrismaService);
    aiClassificationService = module.get<AiClassificationService>(AiClassificationService);
    eventsService = module.get<EventsService>(EventsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a ticket and process triage inline', async () => {
      const createTicketDto = {
        email: 'test@example.com',
        name: 'Test User',
        title: 'Cannot login',
        body: 'I cannot login to my account',
      };

      const mockUser = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockTicket = {
        id: '1',
        title: 'Cannot login',
        body: 'I cannot login to my account',
        status: TicketStatus.PENDING_TRIAGE,
        submitterId: '1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockClassification = {
        category: TicketCategory.BUG_REPORT,
        priority: TicketPriority.HIGH,
        confidence: 0.95,
      };

      const mockTriageResult = {
        id: '1',
        ticketId: '1',
        category: TicketCategory.BUG_REPORT,
        priority: TicketPriority.HIGH,
        summary: 'User experiencing login issues',
        confidence: 0.95,
        createdAt: new Date(),
      };

      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.user.create.mockResolvedValue(mockUser);
      mockPrismaService.user.upsert.mockResolvedValue(mockUser);
      mockPrismaService.ticket.create.mockResolvedValue({
        ...mockTicket,
        submitter: mockUser,
        triageResult: null,
      });
      mockAiClassificationService.classify.mockResolvedValue(mockClassification);
      mockPrismaService.triageResult.create.mockResolvedValue(mockTriageResult);
      mockPrismaService.ticket.findUnique.mockResolvedValue({
        ...mockTicket,
        submitter: mockUser,
        triageResult: mockTriageResult,
      });

      const result = await service.create(createTicketDto);

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('ticket');
      expect(result.ticket.title).toBe('Cannot login');
      expect(mockPrismaService.ticket.create).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all tickets', async () => {
      const mockTickets = [
        {
          id: '1',
          title: 'Test ticket',
          body: 'Test body',
          status: TicketStatus.OPEN,
          submitterId: '1',
          createdAt: new Date(),
          updatedAt: new Date(),
          submitter: {
            id: '1',
            email: 'test@example.com',
            name: 'Test User',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          triageResult: null,
        },
      ];

      mockPrismaService.ticket.findMany.mockResolvedValue(mockTickets);

      const result = await service.findAll();

      expect(result).toEqual(mockTickets);
      expect(result).toHaveLength(1);
      expect(mockPrismaService.ticket.findMany).toHaveBeenCalledWith({
        where: {},
        include: {
          submitter: true,
          triageResult: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    });

    it('should filter tickets by status', async () => {
      const mockTickets = [
        {
          id: '1',
          title: 'Open ticket',
          body: 'Test body',
          status: TicketStatus.OPEN,
          submitterId: '1',
          createdAt: new Date(),
          updatedAt: new Date(),
          submitter: {
            id: '1',
            email: 'test@example.com',
            name: 'Test User',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          triageResult: null,
        },
      ];

      mockPrismaService.ticket.findMany.mockResolvedValue(mockTickets);

      const result = await service.findAll(TicketStatus.OPEN);

      expect(result).toEqual(mockTickets);
      expect(mockPrismaService.ticket.findMany).toHaveBeenCalledWith({
        where: {
          status: TicketStatus.OPEN,
        },
        include: {
          submitter: true,
          triageResult: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    });
  });

  describe('findOne', () => {
    it('should return a single ticket', async () => {
      const mockTicket = {
        id: '1',
        title: 'Test ticket',
        body: 'Test body',
        status: TicketStatus.OPEN,
        submitterId: '1',
        createdAt: new Date(),
        updatedAt: new Date(),
        submitter: {
          id: '1',
          email: 'test@example.com',
          name: 'Test User',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        triageResult: null,
      };

      mockPrismaService.ticket.findUnique.mockResolvedValue(mockTicket);

      const result = await service.findOne('1');

      expect(result).toEqual(mockTicket);
      expect(result?.id).toBe('1');
      expect(mockPrismaService.ticket.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
        include: {
          submitter: true,
          triageResult: true,
        },
      });
    });

    it('should throw NotFoundException if ticket not found', async () => {
      mockPrismaService.ticket.findUnique.mockResolvedValue(null);

      await expect(service.findOne('999')).rejects.toThrow('Ticket with ID 999 not found');
    });
  });
});
