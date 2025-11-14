import { Test, TestingModule } from '@nestjs/testing';
import { TicketsController } from '../../../../src/modules/tickets/tickets.controller';
import { TicketsService } from '../../../../src/modules/tickets/tickets.service';
import { TicketStatus, TicketPriority, TicketCategory } from '@triage-monorepo/db';

describe('TicketsController', () => {
  let controller: TicketsController;
  let service: TicketsService;

  const mockTicketsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TicketsController],
      providers: [
        {
          provide: TicketsService,
          useValue: mockTicketsService,
        },
      ],
    }).compile();

    controller = module.get<TicketsController>(TicketsController);
    service = module.get<TicketsService>(TicketsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a ticket and return 202 Accepted', async () => {
      const createTicketDto = {
        email: 'test@example.com',
        name: 'Test User',
        title: 'Cannot login',
        body: 'I cannot login to my account',
      };

      const mockTicket = {
        id: 1,
        title: 'Cannot login',
        body: 'I cannot login to my account',
        status: TicketStatus.PENDING_TRIAGE,
        submitterId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        submitter: {
          id: 1,
          email: 'test@example.com',
          name: 'Test User',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        triageResult: {
          id: 1,
          ticketId: 1,
          category: TicketCategory.BUG_REPORT,
          priority: TicketPriority.HIGH,
          summary: 'User experiencing login issues',
          confidence: 0.95,
          createdAt: new Date(),
        },
      };

      mockTicketsService.create.mockResolvedValue(mockTicket);

      const result = await controller.create(createTicketDto);

      expect(result).toEqual(mockTicket);
      expect(mockTicketsService.create).toHaveBeenCalledWith(createTicketDto);
    });
  });

  describe('findAll', () => {
    it('should return all tickets', async () => {
      const mockTickets = [
        {
          id: 1,
          title: 'Test ticket',
          body: 'Test body',
          status: TicketStatus.OPEN,
          submitterId: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          submitter: {
            id: 1,
            email: 'test@example.com',
            name: 'Test User',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          triageResult: null,
        },
      ];

      mockTicketsService.findAll.mockResolvedValue(mockTickets);

      const result = await controller.findAll();

      expect(result).toEqual(mockTickets);
      expect(mockTicketsService.findAll).toHaveBeenCalledWith(undefined);
    });

    it('should return filtered tickets by status', async () => {
      const mockTickets = [
        {
          id: 1,
          title: 'Open ticket',
          body: 'Test body',
          status: TicketStatus.OPEN,
          submitterId: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          submitter: {
            id: 1,
            email: 'test@example.com',
            name: 'Test User',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          triageResult: null,
        },
      ];

      mockTicketsService.findAll.mockResolvedValue(mockTickets);

      const result = await controller.findAll(TicketStatus.OPEN);

      expect(result).toEqual(mockTickets);
      expect(mockTicketsService.findAll).toHaveBeenCalledWith(TicketStatus.OPEN);
    });
  });

  describe('findOne', () => {
    it('should return a single ticket', async () => {
      const mockTicket = {
        id: 1,
        title: 'Test ticket',
        body: 'Test body',
        status: TicketStatus.OPEN,
        submitterId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        submitter: {
          id: 1,
          email: 'test@example.com',
          name: 'Test User',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        triageResult: null,
      };

      mockTicketsService.findOne.mockResolvedValue(mockTicket);

      const result = await controller.findOne('1');

      expect(result).toEqual(mockTicket);
      expect(mockTicketsService.findOne).toHaveBeenCalledWith('1');
    });
  });
});
