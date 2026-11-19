import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ActiveSceneClock } from '../packages/core/active-scene-clock.mjs';

test('uses milliseconds as input and returns active seconds without changing its anchor on read', () => {
  const clock = new ActiveSceneClock();
  assert.equal(clock.read(5000), 0);

  clock.start(1000);
  assert.equal(clock.read(900), 0);
  assert.equal(clock.read(1500), 0.5);
  assert.equal(clock.read(1250), 0.25);
  assert.equal(clock.anchor, 1000);
  assert.equal(clock.seconds, 0);
});

test('keeps time stopped until all independent pause reasons are removed', () => {
  const clock = new ActiveSceneClock();
  clock.start(1000);
  clock.pause('user', 1250);
  clock.pause('hidden', 2000);
  clock.pause('context', 3000);
  clock.resume('user', 4000);
  clock.resume('hidden', 5000);
  assert.equal(clock.read(7000), 0.25);

  clock.resume('context', 7000);
  assert.equal(clock.read(7500), 0.75);
});

test('repeated pauses for one reason require one resume', () => {
  const clock = new ActiveSceneClock();
  clock.start(1000);
  clock.pause('user', 1500);
  clock.pause('user', 4000);
  clock.resume('unknown', 5000);
  assert.equal(clock.read(6000), 0.5);

  clock.resume('user', 6000);
  assert.equal(clock.read(6500), 1);
  clock.resume('unknown', 6500);
  assert.equal(clock.read(7000), 1.5);
});

test('replay and reset preserve outstanding environmental pauses', () => {
  const clock = new ActiveSceneClock();
  clock.pause('hidden', 0);
  clock.start(1000);
  assert.equal(clock.read(2000), 0);
  clock.resume('hidden', 2000);
  assert.equal(clock.read(2500), 0.5);

  clock.pause('context', 2600);
  clock.reset(3000);
  assert.equal(clock.read(4000), 0);
  clock.start(4000);
  assert.equal(clock.read(5000), 0);
  clock.resume('context', 5000);
  assert.equal(clock.read(5250), 0.25);

  clock.reset(5250);
  assert.equal(clock.read(6000), 0);
  clock.start(6000);
  assert.equal(clock.read(6250), 0.25);
});

test('supports the existing runtime QA seek through seconds and anchor', () => {
  const clock = new ActiveSceneClock();
  clock.start(1000);
  clock.pause('user', 1500);
  clock.seconds = 7.125;
  clock.anchor = 2000;
  clock.pause('qa', 2000);
  clock.resume('qa', 3000);
  assert.equal(clock.read(4000), 7.125);

  clock.resume('user', 4000);
  assert.equal(clock.read(4125), 7.25);
});
