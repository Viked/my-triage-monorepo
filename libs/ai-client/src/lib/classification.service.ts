/**
 * AI Classification Service - Transformers.js
 * 
 * This service uses Hugging Face's Transformers.js to perform fast,
 * in-process text classification for ticket categorization and prioritization.
 * 
 * Architecture:
 * - Dual classifiers loaded at startup (category + priority)
 * - Both stored as singletons in memory for instant inference
 * - Runs directly in the Node.js process using ONNX Runtime
 * - No external API calls, 100% local processing
 * 
 * Model Strategy:
 * - Uses zero-shot classification for both category and priority
 * - Provides confidence scores for each prediction
 * - Can be replaced with fine-tuned models for better accuracy
 * - Recommended: Fine-tune DistilBERT on support ticket data
 * 
 * Performance:
 * - Each classification takes ~50-200ms on CPU
 * - Parallel execution of category + priority classifiers
 * - Non-blocking (async/await)
 * - Suitable for real-time inline processing
 */

import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { pipeline } from '@huggingface/transformers';

// Type definitions for classification results
interface ClassificationResult {
  label: string;
  score: number;
}

interface TriageClassification {
  category: string;
  priority: string;
  confidence: number;
}

@Injectable()
export class AiClassificationService implements OnModuleInit {
  private readonly logger = new Logger(AiClassificationService.name);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private categoryClassifier: any = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private priorityClassifier: any = null;

  // Categories for team routing with AI-optimized descriptions
  // Each description is distinct and actionable for better classifier accuracy
  private readonly CATEGORIES = [
    'technical malfunction where software crashes, freezes, or produces errors',
    'user request to add new functionality, features, or improvements to the product',
    'financial issue with payments, charges, refunds, or subscription billing',
    'informational question about how to use existing features or general inquiry',
    'data breach, unauthorized access, password reset, or account security concern',
  ];

  // Priority levels with clear urgency indicators for AI classification
  // Descriptions help the model understand business impact and time sensitivity
  private readonly PRIORITIES = [
    'critical emergency requiring immediate attention with severe business impact',
    'important issue that significantly affects user productivity but has workarounds',
    'standard request with moderate importance and no immediate urgency',
    'minor suggestion or low-priority enhancement with minimal business impact',
  ];

  /**
   * Initialize both classification models when the NestJS module starts
   * This ensures models are ready before any classification requests
   */
  async onModuleInit() {
    try {
      this.logger.log('Loading AI classification models...');
      
      // Load category classifier
      this.categoryClassifier = await pipeline(
        'zero-shot-classification',
        'Xenova/distilbert-base-uncased-mnli'
      );
      this.logger.log('✓ Category classifier loaded');

      // Load priority classifier (reuse same model for efficiency)
      this.priorityClassifier = await pipeline(
        'zero-shot-classification',
        'Xenova/distilbert-base-uncased-mnli'
      );
      this.logger.log('✓ Priority classifier loaded');

      this.logger.log('✓ All AI classification models ready');
    } catch (error) {
      this.logger.error('Failed to load classification models:', error);
      // Don't throw - allow the app to start but log the error
      // Classification will gracefully fail with default results
    }
  }

  /**
   * Classify a ticket using dual AI classifiers for category and priority
   * Both classifications run in parallel for optimal performance
   * 
   * @param text - The ticket title and body combined
   * @returns Triage classification with category, priority, and confidence
   */
  async classify(text: string): Promise<TriageClassification> {
    if (!this.categoryClassifier || !this.priorityClassifier) {
      this.logger.warn('Classifiers not initialized, returning default classification');
      return {
        category: 'GENERAL_QUERY',
        priority: 'MEDIUM',
        confidence: 0.5,
      };
    }

    try {
      // Run both classifiers in parallel for performance
      const [categoryResult, priorityResult] = await Promise.all([
        this.categoryClassifier(text, this.CATEGORIES, {
          multi_label: false,
        }) as Promise<{ labels: string[]; scores: number[] }>,
        this.priorityClassifier(text, this.PRIORITIES, {
          multi_label: false,
        }) as Promise<{ labels: string[]; scores: number[] }>,
      ]);

      // Extract top predictions
      const topCategory = categoryResult.labels[0];
      const categoryConfidence = categoryResult.scores[0];
      const topPriority = priorityResult.labels[0];
      const priorityConfidence = priorityResult.scores[0];

      // Map AI predictions to our enum values
      const mappedCategory = this.mapCategory(topCategory);
      const mappedPriority = this.mapPriority(topPriority);

      // Use the lower confidence as overall confidence (conservative)
      const overallConfidence = Math.min(categoryConfidence, priorityConfidence);

      this.logger.debug(
        `AI Classification: ${mappedCategory} (${(categoryConfidence * 100).toFixed(1)}%), ` +
        `Priority: ${mappedPriority} (${(priorityConfidence * 100).toFixed(1)}%)`
      );

      return {
        category: mappedCategory,
        priority: mappedPriority,
        confidence: overallConfidence,
      };
    } catch (error) {
      this.logger.error('AI classification error:', error);
      return {
        category: 'GENERAL_QUERY',
        priority: 'MEDIUM',
        confidence: 0.5,
      };
    }
  }

  /**
   * Map AI priority prediction to database enum values
   * Uses semantic understanding of urgency levels from the model
   */
  private mapPriority(priority: string): string {
    const priorityLower = priority.toLowerCase();
    
    if (priorityLower.includes('critical') || priorityLower.includes('emergency') || priorityLower.includes('immediate')) {
      return 'URGENT';
    } else if (priorityLower.includes('important') || priorityLower.includes('significant')) {
      return 'HIGH';
    } else if (priorityLower.includes('standard') || priorityLower.includes('moderate')) {
      return 'MEDIUM';
    } else {
      return 'LOW';
    }
  }

  /**
   * Map AI category prediction to database enum values for team routing
   * Uses semantic understanding from the model's detailed descriptions
   */
  private mapCategory(category: string): string {
    const categoryLower = category.toLowerCase();
    
    // Map based on key semantic indicators from AI descriptions
    if (categoryLower.includes('malfunction') || categoryLower.includes('crash') || categoryLower.includes('error')) {
      return 'BUG_REPORT';
    } else if (categoryLower.includes('functionality') || categoryLower.includes('feature') || categoryLower.includes('improvement')) {
      return 'FEATURE_REQUEST';
    } else if (categoryLower.includes('financial') || categoryLower.includes('payment') || categoryLower.includes('billing') || categoryLower.includes('charge')) {
      return 'BILLING_ISSUE';
    } else if (categoryLower.includes('security') || categoryLower.includes('breach') || categoryLower.includes('unauthorized') || categoryLower.includes('password')) {
      return 'SECURITY';
    } else {
      return 'GENERAL_QUERY';
    }
  }
}
