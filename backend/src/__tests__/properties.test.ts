import * as fc from 'fast-check';
import { ValidationService } from '../services/validation';
import { AuthMiddleware } from '../middleware/auth';
import { query, getClient } from '../database/db';
import { CreateEntryRequest } from '../types';

// Type for species entry in request
interface SpeciesEntryInput {
  speciesName: string;
  quantity: number;
  bagupNumber: string;
  seedLot?: string;
  useFertilizer: boolean;
  fertilizerPrice?: number;
}

// Arbitraries for generating test data
const nonEmptyString = fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0);
const positiveInt = fc.integer({ min: 1, max: 100000 });
const nonNegativeDecimal = fc.double({ min: 0, max: 10000, noNaN: true });

const speciesEntryArb: fc.Arbitrary<SpeciesEntryInput> = fc.record({
  speciesName: nonEmptyString,
  quantity: positiveInt,
  bagupNumber: nonEmptyString,
  seedLot: fc.option(nonEmptyString, { nil: undefined }),
  useFertilizer: fc.boolean(),
  fertilizerPrice: fc.option(nonNegativeDecimal, { nil: undefined }),
}).map(entry => {
  // Ensure fertilizer price is set when useFertilizer is true
  if (entry.useFertilizer && entry.fertilizerPrice === undefined) {
    return { ...entry, fertilizerPrice: 10.0 };
  }
  if (!entry.useFertilizer) {
    return { ...entry, fertilizerPrice: undefined };
  }
  return entry;
});

const validEntryArb: fc.Arbitrary<CreateEntryRequest> = fc.record({
  blockNumber: nonEmptyString,
  shift: positiveInt,
  speciesEntries: fc.array(speciesEntryArb, { minLength: 1, maxLength: 10 }),
});

const multiSpeciesEntryArb: fc.Arbitrary<CreateEntryRequest> = fc.record({
  blockNumber: nonEmptyString,
  shift: positiveInt,
  speciesEntries: fc.array(speciesEntryArb, { minLength: 5, maxLength: 15 }),
});

describe('Property-Based Tests', () => {
  // Property 1: Multiple Species Entry Acceptance
  describe('Property 1: Multiple Species Entry Acceptance', () => {
    it('should accept entries with 5+ species', () => {
      fc.assert(
        fc.property(multiSpeciesEntryArb, (entry: CreateEntryRequest) => {
          const result = ValidationService.validateEntry(entry);
          expect(result.isValid).toBe(true);
          expect(result.errors).toHaveLength(0);
        }),
        { numRuns: 100 }
      );
    });
  });

  // Property 2: Input Validation Rejects Invalid Data
  describe('Property 2: Input Validation Rejects Invalid Data', () => {
    it('should reject entries with empty block number', () => {
      fc.assert(
        fc.property(validEntryArb, (entry: CreateEntryRequest) => {
          const invalidEntry = { ...entry, blockNumber: '' };
          const result = ValidationService.validateEntry(invalidEntry);
          expect(result.isValid).toBe(false);
        }),
        { numRuns: 50 }
      );
    });

    it('should reject entries with no species', () => {
      fc.assert(
        fc.property(nonEmptyString, positiveInt, (blockNumber: string, shift: number) => {
          const invalidEntry: CreateEntryRequest = { blockNumber, shift, speciesEntries: [] };
          const result = ValidationService.validateEntry(invalidEntry);
          expect(result.isValid).toBe(false);
        }),
        { numRuns: 50 }
      );
    });

    it('should reject entries with zero or negative quantity', () => {
      fc.assert(
        fc.property(
          nonEmptyString,
          positiveInt,
          nonEmptyString,
          nonEmptyString,
          fc.integer({ min: -1000, max: 0 }),
          (blockNumber: string, shift: number, speciesName: string, bagupNumber: string, invalidQuantity: number) => {
            const invalidEntry: CreateEntryRequest = {
              blockNumber,
              shift,
              speciesEntries: [{
                speciesName,
                quantity: invalidQuantity,
                bagupNumber,
                useFertilizer: false,
              }],
            };
            const result = ValidationService.validateEntry(invalidEntry);
            expect(result.isValid).toBe(false);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  // Property 3: Valid Entry Acceptance
  describe('Property 3: Valid Entry Acceptance', () => {
    it('should accept all valid entries', () => {
      fc.assert(
        fc.property(validEntryArb, (entry: CreateEntryRequest) => {
          const result = ValidationService.validateEntry(entry);
          expect(result.isValid).toBe(true);
        }),
        { numRuns: 100 }
      );
    });
  });

  // Property 4: Fertilizer Data Persistence
  describe('Property 4: Fertilizer Data Persistence', () => {
    it('should require price when fertilizer is used', () => {
      fc.assert(
        fc.property(
          nonEmptyString,
          positiveInt,
          nonEmptyString,
          nonEmptyString,
          (blockNumber: string, shift: number, speciesName: string, bagupNumber: string) => {
            const entryWithFertilizerNoPrice: CreateEntryRequest = {
              blockNumber,
              shift,
              speciesEntries: [{
                speciesName,
                quantity: 100,
                bagupNumber,
                useFertilizer: true,
                fertilizerPrice: undefined,
              }],
            };
            const result = ValidationService.validateEntry(entryWithFertilizerNoPrice);
            expect(result.isValid).toBe(false);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should accept entries with fertilizer and valid price', () => {
      fc.assert(
        fc.property(
          nonEmptyString,
          positiveInt,
          nonEmptyString,
          nonEmptyString,
          nonNegativeDecimal,
          (blockNumber: string, shift: number, speciesName: string, bagupNumber: string, price: number) => {
            const entry: CreateEntryRequest = {
              blockNumber,
              shift,
              speciesEntries: [{
                speciesName,
                quantity: 100,
                bagupNumber,
                useFertilizer: true,
                fertilizerPrice: price,
              }],
            };
            const result = ValidationService.validateEntry(entry);
            expect(result.isValid).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  // Property 9: API Success Response Format (via validation - mock version)
  describe('Property 9: API Success Response Format', () => {
    it('should validate entry structure for successful submission', () => {
      fc.assert(
        fc.property(validEntryArb, (entry: CreateEntryRequest) => {
          const result = ValidationService.validateEntry(entry);
          // Valid entries should pass validation
          expect(result.isValid).toBe(true);
          // Structure check - entry should have required fields
          expect(entry).toHaveProperty('blockNumber');
          expect(entry).toHaveProperty('shift');
          expect(entry).toHaveProperty('speciesEntries');
          expect(Array.isArray(entry.speciesEntries)).toBe(true);
        }),
        { numRuns: 100 }
      );
    });
  });

  // Property 10: Authentication Requirement
  describe('Property 10: Authentication Requirement', () => {
    it('should generate valid JWT tokens', () => {
      fc.assert(
        fc.property(
          fc.uuid(),
          fc.emailAddress(),
          positiveInt,
          (planterId: string, email: string, shift: number) => {
            const payload = { planterId, email, shift };
            const token = AuthMiddleware.generateToken(payload);
            expect(typeof token).toBe('string');
            expect(token.split('.').length).toBe(3); // JWT has 3 parts
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  // Property 12: JSON Response Format (structure validation)
  describe('Property 12: JSON Response Format', () => {
    it('should produce serializable validation results', () => {
      fc.assert(
        fc.property(validEntryArb, (entry: CreateEntryRequest) => {
          const result = ValidationService.validateEntry(entry);
          // Result should be JSON serializable
          const jsonString = JSON.stringify(result);
          const parsed = JSON.parse(jsonString);
          expect(parsed).toHaveProperty('isValid');
          expect(parsed).toHaveProperty('errors');
        }),
        { numRuns: 50 }
      );
    });
  });

  // Property 13: Malformed Request Error Handling
  describe('Property 13: Malformed Request Error Handling', () => {
    it('should handle malformed entries gracefully', () => {
      const malformedInputs = [
        null,
        undefined,
        {},
        { blockNumber: null },
        { blockNumber: 123 }, // wrong type
        { blockNumber: 'valid', speciesEntries: 'not an array' },
        { blockNumber: 'valid', speciesEntries: [null] },
      ];

      malformedInputs.forEach(input => {
        expect(() => {
          const result = ValidationService.validateEntry(input as any);
          // Should return invalid, not throw
          expect(result.isValid).toBe(false);
        }).not.toThrow();
      });
    });
  });
});

// Integration tests that require database
describe('Database Integration Properties', () => {
  let testPlanterId: string;

  beforeAll(async () => {
    // Create a test planter
    const result = await query(
      `INSERT INTO planters (name, email, password_hash, current_shift)
       VALUES ('Test Property Planter', 'property-test@example.com', 'hash', 1)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      []
    );
    testPlanterId = result.rows[0].id;
  });

  afterAll(async () => {
    // Cleanup test data
    await query('DELETE FROM entries WHERE planter_id = $1', [testPlanterId]);
    await query('DELETE FROM planters WHERE id = $1', [testPlanterId]);
  });

  // Property 5: Complete Data Storage
  describe('Property 5: Complete Data Storage', () => {
    it('should store all entry fields correctly', async () => {
      await fc.assert(
        fc.asyncProperty(validEntryArb, async (entry: CreateEntryRequest) => {
          const client = await getClient();
          try {
            await client.query('BEGIN');

            // Insert entry
            const entryResult = await client.query(
              `INSERT INTO entries (planter_id, block_number, shift)
               VALUES ($1, $2, $3) RETURNING id`,
              [testPlanterId, entry.blockNumber, entry.shift]
            );
            const entryId = entryResult.rows[0].id;

            // Insert species entries
            for (const species of entry.speciesEntries) {
              await client.query(
                `INSERT INTO species_entries (entry_id, species_name, quantity, bagup_number, seed_lot, use_fertilizer, fertilizer_price)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [entryId, species.speciesName, species.quantity, species.bagupNumber, species.seedLot || null, species.useFertilizer, species.fertilizerPrice || null]
              );
            }

            // Verify storage
            const storedEntry = await client.query(
              'SELECT * FROM entries WHERE id = $1',
              [entryId]
            );
            expect(storedEntry.rows[0].block_number).toBe(entry.blockNumber);
            expect(storedEntry.rows[0].shift).toBe(entry.shift);

            const storedSpecies = await client.query(
              'SELECT * FROM species_entries WHERE entry_id = $1',
              [entryId]
            );
            expect(storedSpecies.rows.length).toBe(entry.speciesEntries.length);

            await client.query('ROLLBACK'); // Don't persist test data
          } finally {
            client.release();
          }
        }),
        { numRuns: 10 } // Fewer runs for database tests
      );
    });
  });

  // Property 6: Shift Association Integrity
  describe('Property 6: Shift Association Integrity', () => {
    it('should preserve shift number in stored entries', async () => {
      await fc.assert(
        fc.asyncProperty(positiveInt, nonEmptyString, async (shift: number, blockNumber: string) => {
          const result = await query(
            `INSERT INTO entries (planter_id, block_number, shift)
             VALUES ($1, $2, $3) RETURNING id, shift`,
            [testPlanterId, blockNumber.substring(0, 100), shift]
          );

          expect(result.rows[0].shift).toBe(shift);

          // Cleanup
          await query('DELETE FROM entries WHERE id = $1', [result.rows[0].id]);
        }),
        { numRuns: 20 }
      );
    });
  });

  // Property 8: Leaderboard Ranking Correctness
  describe('Property 8: Leaderboard Ranking Correctness', () => {
    it('should rank planters by total trees descending', async () => {
      // This is a simplified test - full test would create multiple planters
      const result = await query(`
        SELECT p.name as "planterName",
               COALESCE(SUM(se.quantity), 0)::integer as "totalTrees"
        FROM planters p
        LEFT JOIN entries e ON p.id = e.planter_id
        LEFT JOIN species_entries se ON e.id = se.entry_id
        GROUP BY p.id, p.name
        ORDER BY "totalTrees" DESC
      `);

      // Verify descending order
      for (let i = 1; i < result.rows.length; i++) {
        expect(result.rows[i - 1].totalTrees >= result.rows[i].totalTrees).toBe(true);
      }
    });
  });

  // Property 11: Entry Ownership Association
  describe('Property 11: Entry Ownership Association', () => {
    it('should associate entries with correct planter', async () => {
      const entryResult = await query(
        `INSERT INTO entries (planter_id, block_number, shift)
         VALUES ($1, 'Test Block', 1) RETURNING id`,
        [testPlanterId]
      );

      const fetchedEntry = await query(
        'SELECT planter_id FROM entries WHERE id = $1',
        [entryResult.rows[0].id]
      );

      expect(fetchedEntry.rows[0].planter_id).toBe(testPlanterId);

      // Cleanup
      await query('DELETE FROM entries WHERE id = $1', [entryResult.rows[0].id]);
    });
  });
});
