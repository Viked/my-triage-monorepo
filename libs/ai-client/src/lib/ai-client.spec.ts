// Mock Transformers.js to avoid localStorage issues
jest.mock('@huggingface/transformers', () => ({
  pipeline: jest.fn(),
}));

describe('AI Client Library', () => {
  it('should export AiModule', async () => {
    const { AiModule } = await import('./ai.module');
    expect(AiModule).toBeDefined();
  });

  it('should export AiClassificationService', async () => {
    const { AiClassificationService } = await import('./classification.service');
    expect(AiClassificationService).toBeDefined();
  });

  it('should export AiSummarizationService', async () => {
    const { AiSummarizationService } = await import('./summarization.service');
    expect(AiSummarizationService).toBeDefined();
  });
});
