/**
 * Tracks active scene time in seconds using caller-supplied monotonic
 * timestamps in milliseconds. Each pause reason is released independently.
 */
export class ActiveSceneClock {
  constructor() {
    this.seconds = 0;
    this.anchor = null;
    this.pauses = new Set();
    this.started = false;
  }

  start(now) {
    this.seconds = 0;
    this.anchor = now;
    this.started = true;
  }

  read(now) {
    const running = this.started && !this.pauses.size && this.anchor !== null;
    return this.seconds + (running ? Math.max(0, now - this.anchor) / 1000 : 0);
  }

  pause(reason, now) {
    this.seconds = this.read(now);
    this.anchor = now;
    this.pauses.add(reason);
  }

  resume(reason, now) {
    this.seconds = this.read(now);
    this.anchor = now;
    this.pauses.delete(reason);
  }

  reset(now) {
    this.seconds = 0;
    this.anchor = now;
    this.started = false;
  }
}
