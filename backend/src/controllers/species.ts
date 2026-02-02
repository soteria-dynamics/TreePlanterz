import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { query } from '../database/db';

export class SpeciesController {
  /**
   * GET /api/species
   * Retrieve list of available species
   * Requirements: 10.3
   */
  static async getSpecies(req: Request, res: Response) {
    try {
      const result = await query(
        `SELECT name FROM species ORDER BY is_default DESC, name ASC`
      );

      const species = result.rows.map(row => row.name);

      return res.json({ species });
    } catch (error) {
      console.error('Error fetching species:', error);

      return res.status(500).json({
        error: 'Failed to fetch species',
        code: 'DATABASE_ERROR',
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * POST /api/species
   * Add custom species to database
   * Requirements: 10.3
   */
  static async createSpecies(req: AuthRequest, res: Response) {
    try {
      const { name } = req.body;

      if (!name || name.trim() === '') {
        return res.status(400).json({
          error: 'Species name is required',
          code: 'VALIDATION_ERROR',
          timestamp: new Date().toISOString()
        });
      }

      const result = await query(
        `INSERT INTO species (name, is_default) VALUES ($1, FALSE) RETURNING id, name`,
        [name.trim()]
      );

      const species = result.rows[0];

      return res.status(201).json({
        id: species.id,
        name: species.name
      });
    } catch (error: any) {
      // Handle duplicate species name
      if (error.code === '23505') {
        return res.status(409).json({
          error: 'Species already exists',
          code: 'DUPLICATE_SPECIES',
          timestamp: new Date().toISOString()
        });
      }

      console.error('Error creating species:', error);

      return res.status(500).json({
        error: 'Failed to create species',
        code: 'DATABASE_ERROR',
        timestamp: new Date().toISOString()
      });
    }
  }
}
