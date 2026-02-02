import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { query } from '../database/db';
import { AuthMiddleware } from '../middleware/auth';
import { AuthPayload } from '../types';

export class AuthController {
  /**
   * Register a new planter
   * POST /api/auth/signup
   */
  static async signup(req: Request, res: Response) {
    try {
      const { name, email, password } = req.body;

      // Validate required fields
      if (!name || !email || !password) {
        return res.status(400).json({
          error: 'Name, email, and password are required',
          code: 'VALIDATION_ERROR',
          timestamp: new Date().toISOString()
        });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          error: 'Invalid email format',
          code: 'VALIDATION_ERROR',
          timestamp: new Date().toISOString()
        });
      }

      // Validate password length
      if (password.length < 6) {
        return res.status(400).json({
          error: 'Password must be at least 6 characters',
          code: 'VALIDATION_ERROR',
          timestamp: new Date().toISOString()
        });
      }

      // Check if email already exists
      const existingUser = await query(
        'SELECT id FROM planters WHERE email = $1',
        [email.toLowerCase()]
      );

      if (existingUser.rows.length > 0) {
        return res.status(409).json({
          error: 'Email already registered',
          code: 'EMAIL_EXISTS',
          timestamp: new Date().toISOString()
        });
      }

      // Hash password
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      // Create planter with default shift 1
      const result = await query(
        `INSERT INTO planters (name, email, password_hash, current_shift)
         VALUES ($1, $2, $3, 1)
         RETURNING id, name, email, current_shift`,
        [name.trim(), email.toLowerCase(), passwordHash]
      );

      const planter = result.rows[0];

      // Generate token
      const payload: AuthPayload = {
        planterId: planter.id,
        email: planter.email,
        shift: planter.current_shift
      };
      const token = AuthMiddleware.generateToken(payload);

      res.status(201).json({
        message: 'Account created successfully',
        token,
        planter: {
          id: planter.id,
          name: planter.name,
          email: planter.email,
          shift: planter.current_shift
        }
      });
    } catch (error) {
      console.error('Signup error:', error);
      res.status(500).json({
        error: 'Failed to create account',
        code: 'INTERNAL_ERROR',
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Login existing planter
   * POST /api/auth/login
   */
  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      // Validate required fields
      if (!email || !password) {
        return res.status(400).json({
          error: 'Email and password are required',
          code: 'VALIDATION_ERROR',
          timestamp: new Date().toISOString()
        });
      }

      // Find planter by email
      const result = await query(
        'SELECT id, name, email, password_hash, current_shift FROM planters WHERE email = $1',
        [email.toLowerCase()]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({
          error: 'Invalid email or password',
          code: 'INVALID_CREDENTIALS',
          timestamp: new Date().toISOString()
        });
      }

      const planter = result.rows[0];

      // Verify password
      const isValid = await bcrypt.compare(password, planter.password_hash);
      if (!isValid) {
        return res.status(401).json({
          error: 'Invalid email or password',
          code: 'INVALID_CREDENTIALS',
          timestamp: new Date().toISOString()
        });
      }

      // Generate token
      const payload: AuthPayload = {
        planterId: planter.id,
        email: planter.email,
        shift: planter.current_shift
      };
      const token = AuthMiddleware.generateToken(payload);

      res.json({
        message: 'Login successful',
        token,
        planter: {
          id: planter.id,
          name: planter.name,
          email: planter.email,
          shift: planter.current_shift
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        error: 'Failed to login',
        code: 'INTERNAL_ERROR',
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Update planter's current shift
   * PUT /api/auth/shift (authenticated)
   */
  static async updateShift(req: Request, res: Response) {
    try {
      const auth = (req as any).auth as AuthPayload;
      const { shift } = req.body;

      if (typeof shift !== 'number' || shift < 1) {
        return res.status(400).json({
          error: 'Shift must be a positive number',
          code: 'VALIDATION_ERROR',
          timestamp: new Date().toISOString()
        });
      }

      await query(
        'UPDATE planters SET current_shift = $1, updated_at = NOW() WHERE id = $2',
        [shift, auth.planterId]
      );

      // Generate new token with updated shift
      const payload: AuthPayload = {
        planterId: auth.planterId,
        email: auth.email,
        shift: shift
      };
      const token = AuthMiddleware.generateToken(payload);

      res.json({
        message: 'Shift updated',
        token,
        shift
      });
    } catch (error) {
      console.error('Update shift error:', error);
      res.status(500).json({
        error: 'Failed to update shift',
        code: 'INTERNAL_ERROR',
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Get current planter profile
   * GET /api/auth/me (authenticated)
   */
  static async getProfile(req: Request, res: Response) {
    try {
      const auth = (req as any).auth as AuthPayload;

      const result = await query(
        'SELECT id, name, email, current_shift, created_at FROM planters WHERE id = $1',
        [auth.planterId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          error: 'Planter not found',
          code: 'NOT_FOUND',
          timestamp: new Date().toISOString()
        });
      }

      const planter = result.rows[0];
      res.json({
        id: planter.id,
        name: planter.name,
        email: planter.email,
        shift: planter.current_shift,
        createdAt: planter.created_at
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({
        error: 'Failed to get profile',
        code: 'INTERNAL_ERROR',
        timestamp: new Date().toISOString()
      });
    }
  }
}
