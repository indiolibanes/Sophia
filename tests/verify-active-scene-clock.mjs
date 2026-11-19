import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { ActiveSceneClock } from '../packages/core/active-scene-clock.mjs';

// Portfolio commit 90ec1d678045ec5f4189ba5e3ffc9959f5163f87.
const sourceBlob = '344426f7c58a00e05e2360b2ce67cf7d0d9c3152';
const sourcePath = process.argv[2];
if (!sourcePath) {
  throw new Error('Usage: node tests/verify-active-scene-clock.mjs <portfolio-launch-timeline.mjs>');
}

const source = await readFile(sourcePath);
const blob = createHash('sha1').update(`blob ${source.length}\0`).update(source).digest('hex');
assert.equal(blob, sourceBlob, 'Use the exact portfolio source recorded in the R0 audit');
const { ActiveSceneClock: OriginalClock } = await import(
  `data:text/javascript;base64,${source.toString('base64')}`
);

const traces = [
  {
    name: 'lifecycle and out-of-order read samples',
    steps: [['read', 900], ['start', 1000], ['read', 900], ['read', 1125],
      ['read', 1000], ['reset', 1200], ['read', 9000], ['start', 9000], ['read', 9001]],
  },
  {
    name: 'overlapping user, visibility and context pauses',
    steps: [['start', 1000], ['pause', 'user', 1250], ['pause', 'hidden', 1400],
      ['pause', 'context', 1500], ['pause', 'user', 1750], ['resume', 'unknown', 1900],
      ['resume', 'context', 2000], ['resume', 'user', 3000], ['read', 4000],
      ['resume', 'hidden', 4500], ['read', 4750], ['resume', 'unknown', 5000], ['read', 5250]],
  },
  {
    name: 'pre-start pause, reset and replay while hidden',
    steps: [['pause', 'hidden', 0], ['start', 1000], ['read', 2000], ['reset', 3000],
      ['read', 3500], ['start', 4000], ['read', 4500], ['resume', 'hidden', 5000], ['read', 5250]],
  },
  {
    name: 'runtime QA seek and replay',
    steps: [['start', 1000], ['pause', 'user', 1250], ['seek', 7.125, 1300],
      ['read', 3000], ['resume', 'qa', 3000], ['read', 3500], ['resume', 'user', 3500],
      ['read', 3750], ['start', 4000], ['read', 4001]],
  },
];

function runTrace(Clock, steps) {
  const clock = new Clock();
  return steps.map(([operation, ...args]) => {
    let result;
    if (operation === 'seek') {
      [clock.seconds, clock.anchor] = args;
      clock.pause('qa', args[1]);
    } else {
      result = clock[operation](...args);
    }
    return [result, clock.seconds, clock.anchor, [...clock.pauses], clock.started];
  });
}

for (const { name, steps } of traces) {
  assert.deepEqual(runTrace(ActiveSceneClock, steps), runTrace(OriginalClock, steps), name);
}
console.log(`PASS: ${traces.length} traces and ${traces.reduce((sum, trace) => sum + trace.steps.length, 0)} steps match the pinned portfolio clock`);
