import { Request, Response } from 'express';
import { query } from '../database/db';

export class QuotesController {
  /**
   * GET /api/quotes/random
   * Retrieve random inspirational quote
   * Requirements: 5.5, 10.4
   */
  static async getRandomQuote(req: Request, res: Response) {
    try {
      // Get random quote using PostgreSQL RANDOM()
      const result = await query(
        `SELECT text, author FROM quotes ORDER BY RANDOM() LIMIT 1`
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          error: 'No quotes available',
          code: 'NOT_FOUND',
          timestamp: new Date().toISOString()
        });
      }

      const quote = result.rows[0];

      return res.json({
        text: quote.text,
        author: quote.author || undefined
      });
    } catch (error) {
      console.error('Error fetching quote:', error);

      return res.status(500).json({
        error: 'Failed to fetch quote',
        code: 'DATABASE_ERROR',
        timestamp: new Date().toISOString()
      });
    }
  }
}
