/**
 * AI Module
 * 
 * This NestJS module provides AI services for ticket triage.
 * It exports both the classification and summarization services
 * for use in other modules.
 * 
 * Both services use Transformers.js for local, in-process AI
 * with no external dependencies.
 */

import { Module } from '@nestjs/common';
import { AiClassificationService } from './classification.service';
import { AiSummarizationService } from './summarization.service';

@Module({
  providers: [AiClassificationService, AiSummarizationService],
  exports: [AiClassificationService, AiSummarizationService],
})
export class AiModule {}
