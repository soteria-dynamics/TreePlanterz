import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { ValidationService } from '../services/validation';
import { getClient } from '../database/db';
import { CreateEntryRequest } from '../types';

export class EntriesController {
  /**
   * POST /api/entries
   * Submit new planting entry
   * Requirements: 1.1, 1.2, 2.4, 2.5, 4.3, 8.1, 8.2, 8.5, 9.4, 10.1
   */
  static async createEntry(req: AuthRequest, res: Response) {
    const client = await getClient();

    try {
      const entryData: CreateEntryRequest = req.body;

      // Validate request
      const validation = ValidationService.validateEntry(entryData);
      if (!validation.isValid) {
        return res.status(400).json({
          error: 'Validation failed',
          code: 'VALIDATION_ERROR',
          validationErrors: ValidationService.errorsToObject(validation.errors),
          timestamp: new Date().toISOString()
        });
      }

      // Get authenticated planter ID
      const planterId = req.auth?.planterId;
      if (!planterId) {
        return res.status(401).json({
          error: 'Authentication required',
          code: 'UNAUTHORIZED',
          timestamp: new Date().toISOString()
        });
      }

      // Begin transaction
      await client.query('BEGIN');

      // Insert entry
      const entryResult = await client.query(
        `INSERT INTO entries (planter_id, block_number, shift, created_at)
         VALUES ($1, $2, $3, NOW())
         RETURNING id, created_at`,
        [planterId, entryData.blockNumber, entryData.shift]
      );

      const entry = entryResult.rows[0];

      // Insert species entries
      for (const species of entryData.speciesEntries) {
        await client.query(
          `INSERT INTO species_entries
           (entry_id, species_name, quantity, bagup_number, seed_lot, use_fertilizer, fertilizer_price)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            entry.id,
            species.speciesName,
            species.quantity,
            species.bagupNumber,
            species.seedLot || null,
            species.useFertilizer,
            species.useFertilizer ? species.fertilizerPrice : null
          ]
        );
      }

      // Commit transaction
      await client.query('COMMIT');

      // Return success response
      return res.status(201).json({
        entryId: entry.id,
        createdAt: entry.created_at.toISOString(),
        message: 'Entry created successfully'
      });
    } catch (error) {
      // Rollback transaction on error
      await client.query('ROLLBACK');
      console.error('Error creating entry:', error);

      return res.status(500).json({
        error: 'Failed to create entry',
        code: 'DATABASE_ERROR',
        timestamp: new Date().toISOString()
      });
    } finally {
      client.release();
    }
  }
}
