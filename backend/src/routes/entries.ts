import { Router } from 'express';
import { EntriesController } from '../controllers/entries';
import { AuthMiddleware } from '../middleware/auth';

const router = Router();

// POST /api/entries - Create new planting entry (protected)
router.post('/', AuthMiddleware.verifyToken, EntriesController.createEntry);

export default router;
