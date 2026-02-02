import { Request, Response } from 'express';
import { query } from '../database/db';

export class LeaderboardController {
  /**
   * GET /api/leaderboard
   * Retrieve leaderboard rankings
   * Requirements: 6.4, 10.2
   */
  static async getLeaderboard(req: Request, res: Response) {
    try {
      const period = req.query.period as string || 'all-time';

      // Build time filter based on period
      let timeFilter = '';
      const now = new Date();

      switch (period) {
        case 'daily':
          timeFilter = `AND DATE(e.created_at) = CURRENT_DATE`;
          break;
        case 'weekly':
          const weekStart = new Date(now);
          weekStart.setDate(now.getDate() - now.getDay());
          timeFilter = `AND e.created_at >= '${weekStart.toISOString()}'`;
          break;
        case 'monthly':
          const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
          timeFilter = `AND e.created_at >= '${monthStart.toISOString()}'`;
          break;
        case 'all-time':
        default:
          timeFilter = '';
      }

      // Query leaderboard with rankings
      const result = await query(
        `SELECT
           p.name AS planter_name,
           SUM(se.quantity) AS total_trees,
           RANK() OVER (ORDER BY SUM(se.quantity) DESC) AS rank
         FROM planters p
         JOIN entries e ON p.id = e.planter_id
         JOIN species_entries se ON e.id = se.entry_id
         WHERE 1=1 ${timeFilter}
         GROUP BY p.id, p.name
         ORDER BY total_trees DESC
         LIMIT 100`
      );

      const entries = result.rows.map(row => ({
        planterName: row.planter_name,
        totalTrees: parseInt(row.total_trees),
        rank: parseInt(row.rank)
      }));

      return res.json({
        period,
        entries
      });
    } catch (error) {
      console.error('Error fetching leaderboard:', error);

      return res.status(500).json({
        error: 'Failed to fetch leaderboard',
        code: 'DATABASE_ERROR',
        timestamp: new Date().toISOString()
      });
    }
  }
}
