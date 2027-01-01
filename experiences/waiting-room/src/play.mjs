// Play in zero gravity. A small simulation instead of a fixed choreography: she is a
// body on springs that chases the brass ball, catches it, tumbles, throws it again,
// and at the end comes close to say thank you. The viewer can drag or fling the ball.
// Same steps, same dice: seeking to a second always gives the same picture.
const BOUNDS = {x: [-2.1, 2.1], y: [0.62, 2.35], z: [-1.9, 0.35]};
// 0 upright, 1 bowed: down without haste, held a moment, and up again
export const bowing = (t) => { const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }; return ease((t - BOW) / 0.8) * (1 - ease((t - BOW - 1.9) / 0.9)); };
export const THANKS = 6.4; // seconds of the goodbye: a wave, then a deep bow
export const BOW = 3.1; // when she begins to bow
export const HOOP = {x: 1.45, y: 1.5, z: -1.1, r: 0.46};
const TRICKS = {flip: 1.15, twirl: 1.25, screw: 1.35};
export const TRICK_NAMES = Object.keys(TRICKS);

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k) => k * k * (3 - 2 * k);

export function createPlay(T) {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const S = {pos: V(), vel: V(), ball: V(), ballVel: V(), quat: new T.Quaternion(), toys: [], events: []};
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const between = (a, b) => a + (b - a) * rnd();
  const somewhere = () => V(between(-1.6, 1.6), between(0.85, 1.95), between(-1.4, 0));

  function reset() {
    seed = 20270101;
    S.pos.set(-1.2, 1.0, -1.2); S.vel.set(0.6, 0.4, 0.2);
    S.ball.set(0.35, 1.45, -0.6); S.ballVel.set(0.5, -0.25, 0.1);
    Object.assign(S, {t: 0, idle: 0, mode: 'chase', holdT: 0, thanksT: 0, cool: 0.4, drag: null, trick: null, lastTrick: 0, next: 0,
      yaw: 0, pitch: 0, roll: 0, reach: 0, hold: 0, done: false, goal: somewhere(), hoopAt: -9, happy: 0});
    S.toys = Array.from({length: 16}, (_, i) => ({kind: i < 4 ? 'book' : 'drop', pos: somewhere(), vel: V(between(-0.12, 0.12), between(-0.12, 0.12), between(-0.08, 0.08)), turn: between(0, 6), rate: between(-0.9, 0.9)}));
    S.events.length = 0;
  }

  const emit = (name) => S.events.push(name);
  function trick(kind) {
    if (S.trick || S.mode === 'thanks') return false;
    S.trick = {kind: kind ?? TRICK_NAMES[S.next++ % TRICK_NAMES.length], k: 0};
    S.lastTrick = S.t; emit('trick');
    return true;
  }
  function thank() { if (S.mode === 'thanks') return false; S.mode = 'thanks'; S.thanksT = 0; S.drag = null; S.trick = null; emit('thanks'); return true; }
  function dragTo(point) { if (S.mode === 'thanks') return; (S.drag ??= V()).copy(point); S.idle = 0; if (S.mode === 'hold') S.mode = 'chase'; }
  function release() { S.drag = null; S.cool = Math.max(S.cool, 0.15); }

  const inside = (p, v, bounce) => {
    let hit = 0;
    for (const a of ['x', 'y', 'z']) {
      const [lo, hi] = BOUNDS[a];
      if (p[a] < lo || p[a] > hi) { p[a] = clamp(p[a], lo, hi); hit = Math.max(hit, Math.abs(v[a])); v[a] *= -bounce; }
    }
    return hit;
  };
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  function tick(dt) {
    S.t += dt; S.idle += dt; S.cool -= dt;
    const held = V(0, 0.02, 0.4).applyQuaternion(S.quat).add(S.pos);

    // the ball
    if (S.drag) {
      const from = S.ball.clone();
      S.ball.lerp(S.drag, 1 - Math.exp(-16 * dt));
      S.ballVel.lerp(S.ball.clone().sub(from).divideScalar(dt).clampLength(0, 3.4), 0.25);
    } else if (S.mode === 'chase') {
      S.ball.addScaledVector(S.ballVel, dt); S.ballVel.multiplyScalar(Math.exp(-0.45 * dt));
      if (inside(S.ball, S.ballVel, 0.9) > 0.5) emit('bounce');
    }

    // where she wants to be
    let goal = S.goal, k = 6, c = 3.4;
    if (S.mode === 'chase') {
      goal = S.ball.clone().add(V(0, -0.06, -0.3)); k = S.drag ? 9 : 7.5;
      if (!S.drag && S.cool <= 0 && held.distanceTo(S.ball) < 0.34) { S.mode = 'hold'; S.holdT = 0; S.goal = somewhere(); S.happy = 1; emit('catch'); }
    } else if (S.mode === 'hold') {
      S.holdT += dt;
      S.ball.lerp(held, 1 - Math.exp(-18 * dt));
      if (S.holdT > 0.45 && S.holdT - dt <= 0.45) trick();
      if (S.holdT > 2.3) { // away it goes, and after it
        S.mode = 'chase'; S.cool = 0.8; emit('toss');
        S.ballVel.subVectors(somewhere(), S.ball).normalize().multiplyScalar(between(1.8, 2.5));
      }
    } else {
      if (S.thanksT < BOW && S.thanksT + dt >= BOW) emit('bow');
      S.thanksT += dt; goal = V(0, 0.98, 0.35); k = 7; c = 4.6;
      S.ball.lerp(held, 1 - Math.exp(-(2 + S.thanksT * 10) * dt));
      if (S.thanksT >= THANKS) S.done = true;
    }

    S.vel.addScaledVector(goal.clone().sub(S.pos), k * dt).multiplyScalar(Math.exp(-c * dt)).clampLength(0, 3.4);
    S.pos.addScaledVector(S.vel, dt);
    if (inside(S.pos, S.vel, 0.7) > 0.9) { emit('bounce'); if (S.mode !== 'thanks') trick('flip'); } // off the wall, over she goes

    // she leans into her own flight, and faces the viewer when she slows
    const speed = S.vel.length(), flying = clamp((speed - 0.35) / 1.4), calm = S.mode === 'thanks';
    const yaw = calm ? 0 : Math.atan2(S.vel.x, Math.abs(S.vel.z) + 1.1) * flying * 1.25;
    const follow = (rate) => 1 - Math.exp(-rate * dt);
    S.yaw += wrap(yaw - S.yaw) * follow(5);
    const bow = calm ? 0.24 * bowing(S.thanksT) : 0;
    S.pitch += ((calm ? bow : clamp(speed * 0.2 - S.vel.y * 0.3, -0.55, 0.85) * flying) - S.pitch) * follow(6);
    S.roll += ((calm ? 0 : clamp(-S.vel.x * 0.3, -0.75, 0.75) + Math.sin(S.t * 1.7) * 0.09) - S.roll) * follow(4);

    if (S.trick) { S.trick.k += dt / TRICKS[S.trick.kind]; if (S.trick.k >= 1) S.trick = null; }
    if (!S.trick && !calm && S.t - S.lastTrick > 3) trick();
    const round = S.trick ? ease(S.trick.k) * Math.PI * 2 : 0, is = (name) => (S.trick?.kind === name ? round : 0);
    S.quat.setFromEuler(new T.Euler(S.pitch + is('flip'), S.yaw + is('twirl'), S.roll + is('screw'), 'YXZ'));

    const near = clamp(1.35 - held.distanceTo(S.ball));
    S.reach += ((S.mode === 'chase' ? 0.35 + 0.65 * near : 0) - S.reach) * follow(7);
    S.hold += ((S.mode === 'hold' || (calm && S.thanksT > 0.5) ? 1 : 0) - S.hold) * follow(7);
    S.happy = Math.max(0, S.happy - dt * 0.55);

    if (Math.hypot(S.pos.x - HOOP.x, S.pos.y - HOOP.y, S.pos.z - HOOP.z) < HOOP.r * 0.75 && S.t - S.hoopAt > 2.5) { S.hoopAt = S.t; S.happy = 1; emit('hoop'); }

    // loose things drift, and scatter when she or the ball comes through
    for (const toy of S.toys) {
      for (const [at, v, reach] of [[S.pos, S.vel, 0.5], [S.ball, S.ballVel, 0.24]]) {
        const away = toy.pos.clone().sub(at), d = away.length();
        if (d < reach && d > 0.001) { toy.vel.addScaledVector(away, (reach - d) / d * 7 * dt).addScaledVector(v, dt * 1.6); toy.rate += dt * 5 * Math.sign(toy.rate || 1); }
      }
      toy.vel.multiplyScalar(Math.exp(-0.25 * dt)); toy.rate *= Math.exp(-0.3 * dt);
      toy.pos.addScaledVector(toy.vel, dt); toy.turn += (toy.rate + 0.25) * dt;
      inside(toy.pos, toy.vel, 0.9);
    }
  }

  reset();
  return {
    state: S, reset, trick, thank, dragTo, release,
    step(dt) { const n = Math.max(1, Math.ceil(dt * 60)); for (let i = 0; i < n; i++) tick(dt / n); },
    seek(t, thanksAt = Infinity) { reset(); for (let i = 0; i < Math.round(t * 30); i++) { if (S.t >= thanksAt) thank(); this.step(1 / 30); } S.events.length = 0; },
  };
}

// What floats in the room with her: the hoop, a few books and drops of water.
export function buildToys(T, {solid, flat}) {
  const group = new T.Group();
  const hoop = new T.Group(); hoop.position.set(HOOP.x, HOOP.y, HOOP.z); hoop.rotation.y = -0.5;
  hoop.add(new T.Mesh(new T.TorusGeometry(HOOP.r, 0.028, 10, 64), flat(0xffc46b)));
  hoop.add(new T.Mesh(new T.TorusGeometry(HOOP.r + 0.07, 0.008, 6, 64), flat(0x86bdf0)));
  group.add(hoop);
  const water = new T.MeshStandardMaterial({color: 0x9fd4ff, emissive: 0x1a3a5a, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.75});
  const covers = [0x17635f, 0x344ebe, 0x8a5a3a, 0x6a2f7a];
  const items = Array.from({length: 16}, (_, i) => {
    let item;
    if (i < 4) {
      item = new T.Group();
      item.add(new T.Mesh(new T.BoxGeometry(0.2, 0.05, 0.27), solid(covers[i])));
      item.add(new T.Mesh(new T.BoxGeometry(0.185, 0.052, 0.25), solid(0xf1e7cf)).translateX(0.012));
    } else item = new T.Mesh(new T.SphereGeometry(0.018 + (i % 4) * 0.012, 12, 10), water);
    group.add(item);
    return item;
  });
  return {
    group,
    update(S) {
      S.toys.forEach((toy, i) => {
        const item = items[i];
        item.position.copy(toy.pos);
        if (toy.kind === 'book') item.rotation.set(toy.turn * 0.7, toy.turn, toy.turn * 0.4);
        else item.scale.set(1 + Math.sin(toy.turn * 5) * 0.14, 1 - Math.sin(toy.turn * 5) * 0.14, 1);
      });
      const lit = Math.max(0, 1 - (S.t - S.hoopAt) * 1.4);
      hoop.scale.setScalar(1 + lit * 0.22);
    },
  };
}
