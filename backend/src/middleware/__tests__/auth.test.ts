import { Request, Response } from 'express';
import { AuthMiddleware, AuthRequest } from '../auth';
import { AuthPayload } from '../../types';

// Mock environment
process.env.JWT_SECRET = 'test-secret-key';

describe('AuthMiddleware', () => {
  let mockRequest: Partial<AuthRequest>;
  let mockResponse: Partial<Response>;
  let nextFunction: jest.Mock;

  beforeEach(() => {
    mockRequest = {
      headers: {}
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    nextFunction = jest.fn();
  });

  describe('verifyToken', () => {
    it('should accept valid token and attach auth to request', () => {
      const payload: AuthPayload = {
        planterId: '123e4567-e89b-12d3-a456-426614174000',
        email: 'test@example.com',
        shift: 1
      };

      const token = AuthMiddleware.generateToken(payload);
      mockRequest.headers = {
        authorization: `Bearer ${token}`
      };

      AuthMiddleware.verifyToken(
        mockRequest as AuthRequest,
        mockResponse as Response,
        nextFunction
      );

      expect(nextFunction).toHaveBeenCalled();
      expect(mockRequest.auth).toBeDefined();
      expect(mockRequest.auth?.planterId).toBe(payload.planterId);
      expect(mockRequest.auth?.email).toBe(payload.email);
      expect(mockRequest.auth?.shift).toBe(payload.shift);
    });

    it('should reject request without authorization header', () => {
      AuthMiddleware.verifyToken(
        mockRequest as AuthRequest,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'Authentication required',
          code: 'UNAUTHORIZED'
        })
      );
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should reject request with malformed authorization header', () => {
      mockRequest.headers = {
        authorization: 'InvalidFormat token123'
      };

      AuthMiddleware.verifyToken(
        mockRequest as AuthRequest,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should reject request with invalid token', () => {
      mockRequest.headers = {
        authorization: 'Bearer invalid.token.here'
      };

      AuthMiddleware.verifyToken(
        mockRequest as AuthRequest,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'Invalid token',
          code: 'INVALID_TOKEN'
        })
      );
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should reject expired token', (done) => {
      // Create token that expires immediately
      const oldSecret = process.env.JWT_SECRET;
      process.env.JWT_EXPIRES_IN = '1ms';

      const payload: AuthPayload = {
        planterId: '123e4567-e89b-12d3-a456-426614174000',
        email: 'test@example.com',
        shift: 1
      };

      const token = AuthMiddleware.generateToken(payload);

      // Wait for token to expire
      setTimeout(() => {
        mockRequest.headers = {
          authorization: `Bearer ${token}`
        };

        AuthMiddleware.verifyToken(
          mockRequest as AuthRequest,
          mockResponse as Response,
          nextFunction
        );

        expect(mockResponse.status).toHaveBeenCalledWith(401);
        expect(mockResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            error: 'Token expired',
            code: 'TOKEN_EXPIRED'
          })
        );
        expect(nextFunction).not.toHaveBeenCalled();

        // Restore
        process.env.JWT_SECRET = oldSecret;
        delete process.env.JWT_EXPIRES_IN;
        done();
      }, 10);
    });
  });

  describe('generateToken', () => {
    it('should generate valid JWT token', () => {
      const payload: AuthPayload = {
        planterId: '123e4567-e89b-12d3-a456-426614174000',
        email: 'test@example.com',
        shift: 1
      };

      const token = AuthMiddleware.generateToken(payload);
      expect(token).toBeTruthy();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
    });
  });
});
