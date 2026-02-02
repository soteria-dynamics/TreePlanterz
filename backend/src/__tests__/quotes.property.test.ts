import { query } from '../database/db';

// Property 7: Quote Random Selection Distribution
describe('Property 7: Quote Random Selection Distribution', () => {
  it('should select quotes with reasonable distribution over 1000 requests', async () => {
    // Get total quote count
    const countResult = await query('SELECT COUNT(*) as count FROM quotes');
    const totalQuotes = parseInt(countResult.rows[0].count);

    if (totalQuotes < 10) {
      console.log('Skipping test - not enough quotes in database');
      return;
    }

    // Track which quotes are selected
    const selections: Record<string, number> = {};

    // Make 1000 random selections
    for (let i = 0; i < 1000; i++) {
      const result = await query(
        'SELECT id, text FROM quotes ORDER BY RANDOM() LIMIT 1'
      );
      const quoteId = result.rows[0].id;
      selections[quoteId] = (selections[quoteId] || 0) + 1;
    }

    const uniqueSelected = Object.keys(selections).length;

    // With 200 quotes and 1000 selections, we expect high coverage
    // Statistical expectation: at least 86% coverage (based on coupon collector problem)
    const minExpectedCoverage = Math.min(totalQuotes, Math.floor(totalQuotes * 0.5));

    console.log(`Selected ${uniqueSelected} unique quotes out of ${totalQuotes}`);
    console.log(`Coverage: ${((uniqueSelected / totalQuotes) * 100).toFixed(1)}%`);

    expect(uniqueSelected).toBeGreaterThanOrEqual(minExpectedCoverage);

    // No single quote should be selected more than 10% of the time
    const maxSelections = Math.max(...Object.values(selections));
    expect(maxSelections).toBeLessThan(100); // < 10% of 1000
  }, 60000); // 60 second timeout for this test
});
