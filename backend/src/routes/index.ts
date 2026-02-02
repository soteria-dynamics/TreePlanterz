import { Router } from 'express';
import entriesRouter from './entries';
import { LeaderboardController } from '../controllers/leaderboard';
import { QuotesController } from '../controllers/quotes';
import { SpeciesController } from '../controllers/species';
import { AuthController } from '../controllers/auth';
import { AuthMiddleware } from '../middleware/auth';

const router = Router();

// Auth routes (public)
router.post('/auth/signup', AuthController.signup);
router.post('/auth/login', AuthController.login);
router.get('/auth/me', AuthMiddleware.verifyToken, AuthController.getProfile);
router.put('/auth/shift', AuthMiddleware.verifyToken, AuthController.updateShift);

// Entries routes
router.use('/entries', entriesRouter);

// Leaderboard routes (public)
router.get('/leaderboard', LeaderboardController.getLeaderboard);

// Quotes routes (public)
router.get('/quotes/random', QuotesController.getRandomQuote);

// Species routes
router.get('/species', SpeciesController.getSpecies); // Public
router.post('/species', AuthMiddleware.verifyToken, SpeciesController.createSpecies); // Protected

export default router;
