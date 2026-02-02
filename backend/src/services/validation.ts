import { CreateEntryRequest, ValidationError } from '../types';

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export class ValidationService {
  /**
   * Validates a planting entry
   * Requirements: 1.5, 3.1, 3.3, 3.4, 8.3
   */
  static validateEntry(entry: Partial<CreateEntryRequest>): ValidationResult {
    const errors: ValidationError[] = [];

    // Handle null/undefined input gracefully
    if (!entry || typeof entry !== 'object') {
      errors.push({
        field: 'entry',
        message: 'Invalid entry: must be a non-null object'
      });
      return { isValid: false, errors };
    }

    // Block number validation (required)
    if (!entry.blockNumber || typeof entry.blockNumber !== 'string' || entry.blockNumber.trim() === '') {
      errors.push({
        field: 'blockNumber',
        message: 'Block number is required'
      });
    } else if (entry.blockNumber.length > 100) {
      errors.push({
        field: 'blockNumber',
        message: 'Block number must be 100 characters or less'
      });
    }

    // Shift validation (required, positive integer)
    if (entry.shift === undefined || entry.shift === null) {
      errors.push({
        field: 'shift',
        message: 'Shift number is required'
      });
    } else if (!Number.isInteger(entry.shift) || entry.shift < 1) {
      errors.push({
        field: 'shift',
        message: 'Shift must be a positive integer'
      });
    }

    // Species entries validation
    if (!entry.speciesEntries || !Array.isArray(entry.speciesEntries)) {
      errors.push({
        field: 'speciesEntries',
        message: 'At least one species entry is required'
      });
    } else if (entry.speciesEntries.length === 0) {
      errors.push({
        field: 'speciesEntries',
        message: 'At least one species entry is required'
      });
    } else {
      // Validate each species entry
      entry.speciesEntries.forEach((species, index) => {
        const prefix = `speciesEntries[${index}]`;

        // Handle null/undefined species entry
        if (!species || typeof species !== 'object') {
          errors.push({
            field: prefix,
            message: 'Invalid species entry: must be a non-null object'
          });
          return;
        }

        // Species name validation (required)
        if (!species.speciesName || typeof species.speciesName !== 'string' || species.speciesName.trim() === '') {
          errors.push({
            field: `${prefix}.speciesName`,
            message: 'Species name is required'
          });
        } else if (species.speciesName.length > 255) {
          errors.push({
            field: `${prefix}.speciesName`,
            message: 'Species name must be 255 characters or less'
          });
        }

        // Quantity validation (required, positive integer)
        if (species.quantity === undefined || species.quantity === null) {
          errors.push({
            field: `${prefix}.quantity`,
            message: 'Quantity is required'
          });
        } else if (!Number.isInteger(species.quantity) || species.quantity <= 0) {
          errors.push({
            field: `${prefix}.quantity`,
            message: 'Quantity must be a positive integer'
          });
        }

        // Bagup number validation (required)
        if (!species.bagupNumber || species.bagupNumber.trim() === '') {
          errors.push({
            field: `${prefix}.bagupNumber`,
            message: 'Bagup number is required'
          });
        } else if (species.bagupNumber.length > 100) {
          errors.push({
            field: `${prefix}.bagupNumber`,
            message: 'Bagup number must be 100 characters or less'
          });
        }

        // Seed lot validation (optional, but max length if provided)
        if (species.seedLot && species.seedLot.length > 100) {
          errors.push({
            field: `${prefix}.seedLot`,
            message: 'Seed lot must be 100 characters or less'
          });
        }

        // Fertilizer validation
        if (species.useFertilizer) {
          if (species.fertilizerPrice === undefined || species.fertilizerPrice === null) {
            errors.push({
              field: `${prefix}.fertilizerPrice`,
              message: 'Fertilizer price is required when fertilizer is used'
            });
          } else if (typeof species.fertilizerPrice !== 'number' || species.fertilizerPrice < 0) {
            errors.push({
              field: `${prefix}.fertilizerPrice`,
              message: 'Fertilizer price must be a non-negative number'
            });
          }
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Converts validation errors array to object format
   */
  static errorsToObject(errors: ValidationError[]): Record<string, string> {
    return errors.reduce((acc, error) => {
      acc[error.field] = error.message;
      return acc;
    }, {} as Record<string, string>);
  }
}
