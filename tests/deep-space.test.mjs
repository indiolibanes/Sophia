import assert from 'node:assert/strict';
import test from 'node:test';
import { hourglassRadius, makeCloud, sampleInterlude, SHOT_SECONDS } from '../experiences/deep-space/scene.mjs';

test('hourglass cross section keeps a narrow waist and matching opposite lobes', () => {
  assert.ok(hourglassRadius(.55, .68) > 3 * hourglassRadius(0, .68));
  assert.equal(hourglassRadius(-.72, .3), hourglassRadius(.72, .3));
});

test('particle presets are reproducible and the compact preset reuses the same start of the cloud', () => {
  const small = makeCloud(20);
  assert.deepEqual(makeCloud(40).slice(0, 20), small);
  assert.notDeepEqual(makeCloud(20, 2), small);
  assert.ok(small.every((point) => Math.abs(point.y) <= 1.55 && point.opacity > 0));
});

test('seeking the flight is deterministic and respects its endpoints', () => {
  const start = sampleInterlude(0);
  const end = sampleInterlude(SHOT_SECONDS);
  assert.deepEqual(sampleInterlude(-77), start);
  assert.deepEqual(sampleInterlude(Number.NaN), start);
  assert.deepEqual(sampleInterlude(79), end);
  assert.ok(sampleInterlude(11).scale > start.scale);
  assert.ok(end.centerX < start.centerX);
  for (let frame = 1; frame <= SHOT_SECONDS * 24; frame += 1) {
    const before = sampleInterlude((frame - 1) / 24);
    const after = sampleInterlude(frame / 24);
    assert.ok(Math.abs(after.centerX - before.centerX) < .01);
    assert.ok(Math.abs(after.scale - before.scale) < .01);
  }
});
