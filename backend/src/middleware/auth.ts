import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthPayload } from '../types';

export interface AuthRequest extends Request {
  auth?: AuthPayload;
}

export class AuthMiddleware {
  /**
   * Middleware to verify JWT token and extract planter information
   * Requirements: 9.1, 9.2, 9.3
   */
  static verifyToken(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Get token from Authorization header
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          error: 'Authentication required',
          code: 'UNAUTHORIZED',
          timestamp: new Date().toISOString()
        });
      }

      const token = authHeader.substring(7); // Remove 'Bearer ' prefix

      if (!token) {
        return res.status(401).json({
          error: 'No token provided',
          code: 'UNAUTHORIZED',
          timestamp: new Date().toISOString()
        });
      }

      // Verify token
      const secret = process.env.JWT_SECRET;
      if (!secret) {
        throw new Error('JWT_SECRET not configured');
      }

      const decoded = jwt.verify(token, secret) as AuthPayload;

      // Attach auth payload to request
      req.auth = decoded;
      next();
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        return res.status(401).json({
          error: 'Invalid token',
          code: 'INVALID_TOKEN',
          timestamp: new Date().toISOString()
        });
      }

      if (error instanceof jwt.TokenExpiredError) {
        return res.status(401).json({
          error: 'Token expired',
          code: 'TOKEN_EXPIRED',
          timestamp: new Date().toISOString()
        });
      }

      return res.status(500).json({
        error: 'Authentication error',
        code: 'AUTH_ERROR',
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Generate JWT token for a planter
   */
  static generateToken(payload: AuthPayload): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET not configured');
    }

    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
    return jwt.sign(payload as object, secret, { expiresIn: expiresIn as jwt.SignOptions['expiresIn'] });
  }
}
