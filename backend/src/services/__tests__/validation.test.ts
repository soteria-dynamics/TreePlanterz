import { ValidationService } from '../validation';
import { CreateEntryRequest } from '../../types';

describe('ValidationService', () => {
  describe('validateEntry', () => {
    it('should accept valid entry with all required fields', () => {
      const validEntry: CreateEntryRequest = {
        blockNumber: 'B-123',
        shift: 1,
        speciesEntries: [
          {
            speciesName: 'white pine',
            quantity: 100,
            bagupNumber: 'BAG-001',
            seedLot: 'LOT-123',
            useFertilizer: false
          }
        ]
      };

      const result = ValidationService.validateEntry(validEntry);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should accept entry with optional seed lot omitted', () => {
      const entry: CreateEntryRequest = {
        blockNumber: 'B-123',
        shift: 1,
        speciesEntries: [
          {
            speciesName: 'white pine',
            quantity: 100,
            bagupNumber: 'BAG-001',
            useFertilizer: false
          }
        ]
      };

      const result = ValidationService.validateEntry(entry);
      expect(result.isValid).toBe(true);
    });

    it('should accept entry with 5+ species', () => {
      const entry: CreateEntryRequest = {
        blockNumber: 'B-123',
        shift: 1,
        speciesEntries: [
          { speciesName: 'white pine', quantity: 50, bagupNumber: 'B1', useFertilizer: false },
          { speciesName: 'black spruce', quantity: 60, bagupNumber: 'B2', useFertilizer: false },
          { speciesName: 'white spruce', quantity: 70, bagupNumber: 'B3', useFertilizer: false },
          { speciesName: 'douglas fir', quantity: 80, bagupNumber: 'B4', useFertilizer: false },
          { speciesName: 'larch', quantity: 90, bagupNumber: 'B5', useFertilizer: false }
        ]
      };

      const result = ValidationService.validateEntry(entry);
      expect(result.isValid).toBe(true);
    });

    it('should reject entry with missing block number', () => {
      const entry = {
        shift: 1,
        speciesEntries: [
          { speciesName: 'white pine', quantity: 100, bagupNumber: 'BAG-001', useFertilizer: false }
        ]
      } as CreateEntryRequest;

      const result = ValidationService.validateEntry(entry);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field === 'blockNumber')).toBe(true);
    });

    it('should reject entry with empty block number', () => {
      const entry: CreateEntryRequest = {
        blockNumber: '   ',
        shift: 1,
        speciesEntries: [
          { speciesName: 'white pine', quantity: 100, bagupNumber: 'BAG-001', useFertilizer: false }
        ]
      };

      const result = ValidationService.validateEntry(entry);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field === 'blockNumber')).toBe(true);
    });

    it('should reject entry with empty species name', () => {
      const entry: CreateEntryRequest = {
        blockNumber: 'B-123',
        shift: 1,
        speciesEntries: [
          { speciesName: '', quantity: 100, bagupNumber: 'BAG-001', useFertilizer: false }
        ]
      };

      const result = ValidationService.validateEntry(entry);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field.includes('speciesName'))).toBe(true);
    });

    it('should reject entry with missing bagup number', () => {
      const entry = {
        blockNumber: 'B-123',
        shift: 1,
        speciesEntries: [
          { speciesName: 'white pine', quantity: 100, useFertilizer: false }
        ]
      } as CreateEntryRequest;

      const result = ValidationService.validateEntry(entry);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field.includes('bagupNumber'))).toBe(true);
    });

    it('should reject entry with zero quantity', () => {
      const entry: CreateEntryRequest = {
        blockNumber: 'B-123',
        shift: 1,
        speciesEntries: [
          { speciesName: 'white pine', quantity: 0, bagupNumber: 'BAG-001', useFertilizer: false }
        ]
      };

      const result = ValidationService.validateEntry(entry);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field.includes('quantity'))).toBe(true);
    });

    it('should reject entry with negative quantity', () => {
      const entry: CreateEntryRequest = {
        blockNumber: 'B-123',
        shift: 1,
        speciesEntries: [
          { speciesName: 'white pine', quantity: -10, bagupNumber: 'BAG-001', useFertilizer: false }
        ]
      };

      const result = ValidationService.validateEntry(entry);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field.includes('quantity'))).toBe(true);
    });

    it('should require fertilizer price when useFertilizer is true', () => {
      const entry: CreateEntryRequest = {
        blockNumber: 'B-123',
        shift: 1,
        speciesEntries: [
          { speciesName: 'white pine', quantity: 100, bagupNumber: 'BAG-001', useFertilizer: true }
        ]
      };

      const result = ValidationService.validateEntry(entry);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field.includes('fertilizerPrice'))).toBe(true);
    });

    it('should accept fertilizer price when useFertilizer is true', () => {
      const entry: CreateEntryRequest = {
        blockNumber: 'B-123',
        shift: 1,
        speciesEntries: [
          {
            speciesName: 'white pine',
            quantity: 100,
            bagupNumber: 'BAG-001',
            useFertilizer: true,
            fertilizerPrice: 15.50
          }
        ]
      };

      const result = ValidationService.validateEntry(entry);
      expect(result.isValid).toBe(true);
    });

    it('should reject negative fertilizer price', () => {
      const entry: CreateEntryRequest = {
        blockNumber: 'B-123',
        shift: 1,
        speciesEntries: [
          {
            speciesName: 'white pine',
            quantity: 100,
            bagupNumber: 'BAG-001',
            useFertilizer: true,
            fertilizerPrice: -5
          }
        ]
      };

      const result = ValidationService.validateEntry(entry);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field.includes('fertilizerPrice'))).toBe(true);
    });

    it('should reject entry with no species entries', () => {
      const entry = {
        blockNumber: 'B-123',
        shift: 1,
        speciesEntries: []
      } as CreateEntryRequest;

      const result = ValidationService.validateEntry(entry);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field === 'speciesEntries')).toBe(true);
    });
  });

  describe('errorsToObject', () => {
    it('should convert errors array to object', () => {
      const errors = [
        { field: 'blockNumber', message: 'Block number is required' },
        { field: 'shift', message: 'Shift is required' }
      ];

      const result = ValidationService.errorsToObject(errors);
      expect(result).toEqual({
        blockNumber: 'Block number is required',
        shift: 'Shift is required'
      });
    });
  });
});
