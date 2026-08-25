const test = require('node:test');
const assert = require('node:assert');
const { buggyCalculateFare, fixedCalculateFare } = require('../src/fareCalculator');

test('Fare Calculator Unit Tests', async (t) => {

  await t.test('Buggy Implementation Known Failures', async (st) => {
    // 1. Case normalization failure (lowercase input throws error because it can't find it)
    assert.throws(() => {
      buggyCalculateFare('mumbai', 'Pune');
    }, /INVALID INPUT/, 'Buggy should throw error on lowercase input due to case sensitivity');

    // 2. Same stops does not throw error (fails specification requirement for throwing error)
    const result = buggyCalculateFare('Mumbai', 'Mumbai');
    assert.strictEqual(result.fare, 0, 'Buggy calculates 0 instead of throwing an error for identical stops');

    // 3. Wrap-around calculation is incorrect
    // Aurangabad (index 4) to Pune (index 1)
    // Correct distance (clockwise): Aurangabad -> Nagpur (5) + Nagpur -> Mumbai (8) + Mumbai -> Pune (4) = 17 km.
    // Buggy traverses linear segment range (1 to 4) = 11 km.
    const res = buggyCalculateFare('Aurangabad', 'Pune');
    assert.notStrictEqual(res.distance, 17, 'Buggy should calculate the incorrect wrap-around distance');
    assert.strictEqual(res.distance, 11, 'Buggy calculates simple index-range distance (linear) instead');
  });

  await t.test('Fixed Implementation Success Cases', async (st) => {
    // 1. Case normalization works (trim and case-insensitive)
    const resCase = fixedCalculateFare('mumbai', '  Pune  ');
    assert.strictEqual(resCase.distance, 4, 'Should normalize casing and compute distance');
    assert.strictEqual(resCase.fare, 13, 'Should compute fare with base rate (₹10 base + ₹3 for extra km)');

    // 2. Same stops throws INVALID INPUT
    assert.throws(() => {
      fixedCalculateFare('Mumbai', 'Mumbai');
    }, /INVALID INPUT/, 'Should throw INVALID INPUT when source and destination are identical');

    // 3. Standard forward routing works (Pune to Aurangabad)
    // Pune (1) to Aurangabad (4)
    // Segment distances: Pune->Nashik (6) + Nashik->Shirdi (3) + Shirdi->Aurangabad (2) = 11 km.
    // Fare: ₹10 base (covers first 3 km) + (11-3)*3 = ₹34.
    const resForward = fixedCalculateFare('Pune', 'Aurangabad');
    assert.strictEqual(resForward.distance, 11, 'Should compute correct forward distance');
    assert.strictEqual(resForward.fare, 34, 'Should compute correct forward fare');

    // 4. Wrap-around routing works (Aurangabad to Pune)
    // Aurangabad (4) to Pune (1)
    // Segment distances: Aurangabad->Nagpur (5) + Nagpur->Mumbai (8) + Mumbai->Pune (4) = 17 km.
    // Fare: ₹10 base (covers first 3 km) + (17-3)*3 = ₹52.
    const resWrap = fixedCalculateFare('Aurangabad', 'Pune');
    assert.strictEqual(resWrap.distance, 17, 'Should calculate correct wrap-around distance');
    assert.strictEqual(resWrap.fare, 52, 'Should calculate correct wrap-around fare');

    // 5. Invalid stops throw INVALID INPUT
    assert.throws(() => {
      fixedCalculateFare('Mumbai', 'London');
    }, /INVALID INPUT/, 'Should throw INVALID INPUT for invalid destination stop name');

    assert.throws(() => {
      fixedCalculateFare('Delhi', 'Mumbai');
    }, /INVALID INPUT/, 'Should throw INVALID INPUT for invalid source stop name');
  });
});
