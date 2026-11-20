// Hourglass density and perspective adapted from Horologiarius' MyCn 18 observatory.
const TAU = 2 * Math.PI;
export const SHOT_SECONDS = 16;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function smooth(first, last, value) {
  const amount = clamp((value - first) / (last - first), 0, 1);
  return amount * amount * (3 - 2 * amount);
}

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

export function hourglassRadius(height, angle) {
  const latitude = clamp(Math.abs(height), 0, 1);
  const profile = .12 + .76 * Math.sin(latitude ** .8 * Math.PI * .65);
  return profile * (1 + .035 * Math.sin(latitude * 34 + Math.sin(angle * 3)));
}

export function makeCloud(count = 3300, seed = 527) {
  const next = seededRandom(seed);
  return Array.from({ length: count }, () => {
    const height = 2 * next() - 1;
    const angle = next() * TAU;
    const radius = hourglassRadius(height, angle) * (.79 + .32 * next());
    return {
      x: Math.cos(angle) * radius,
      y: height * 1.55,
      z: Math.sin(angle) * radius,
      phase: next() * TAU,
      hue: next(),
      opacity: (.075 + .34 * next()) * (Math.abs(height) > .95 ? .39 : 1),
      size: .42 + 1.4 * next() ** 2,
    };
  });
}

export function sampleInterlude(seconds) {
  const time = clamp(Number.isFinite(seconds) ? seconds : 0, 0, SHOT_SECONDS);
  const approach = smooth(0, 11, time);
  const pass = smooth(8, SHOT_SECONDS, time);
  return {
    time,
    angle: -.37 + .66 * approach + .12 * pass,
    inclination: -.23 + .19 * approach,
    roll: -.29 + .18 * pass,
    scale: .70 + .43 * approach - .13 * pass,
    centerX: .56 - .055 * approach - .16 * pass,
    centerY: .50 + .075 * pass,
    visibility: .28 + .72 * smooth(0, 3.2, time),
  };
}

function projection(width, height, pose) {
  const cx = Math.cos(pose.angle);
  const sx = Math.sin(pose.angle);
  const cy = Math.cos(pose.inclination);
  const sy = Math.sin(pose.inclination);
  const cr = Math.cos(pose.roll);
  const sr = Math.sin(pose.roll);
  const focal = Math.min(width, height) * .232 * pose.scale;
  return (x, y, z) => {
    const left = x * cx - z * sx;
    const across = x * sx + z * cx;
    const vertical = y * cy - across * sy;
    const depth = y * sy + across * cy;
    const scale = focal / (1 + depth * .13);
    return {
      x: width * pose.centerX + (left * cr - vertical * sr) * scale,
      y: height * pose.centerY - (left * sr + vertical * cr) * scale,
      depth,
    };
  };
}

export function createInterlude(ctx, compact) {
  const cloud = makeCloud(compact ? 2050 : 3900);
  const random = seededRandom(29);
  const stars = Array.from({ length: compact ? 180 : 330 }, () => ({
    x: random(), y: random(), radius: .28 + random() ** 3 * 1.24, alpha: .18 + .57 * random(),
  }));

  return (width, height, seconds) => {
    const pose = sampleInterlude(seconds);
    const { time, visibility } = pose;
    const project = projection(width, height, pose);
    const center = project(0, 0, 0);
    const glow = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, height * .72);
    glow.addColorStop(0, '#283348');
    glow.addColorStop(.40, '#151a2b');
    glow.addColorStop(1, '#060910');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#cbdff0';
    for (const star of stars) {
      const x = ((star.x + .015 * time * star.radius) % 1) * width;
      ctx.globalAlpha = star.alpha;
      ctx.fillRect(x, star.y * height, star.radius, star.radius);
    }

    const particles = cloud.map((p) => {
      const phase = p.phase + time * .29;
      const radial = 1 + .032 * Math.sin(phase);
      return { p, q: project(p.x * radial, p.y + .018 * Math.cos(phase * 1.3), p.z * radial) };
    }).sort((left, right) => right.q.depth - left.q.depth);
    for (const { p, q } of particles) {
      ctx.globalAlpha = p.opacity * visibility;
      ctx.fillStyle = p.hue > .58 ? '#f0a381' : p.hue > .23 ? '#bb665e' : '#82c5d1';
      ctx.beginPath();
      ctx.arc(q.x, q.y, p.size * pose.scale, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const radius = Math.min(width, height) * .09 * pose.scale;
    const halo = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, radius);
    halo.addColorStop(0, '#fff3c8');
    halo.addColorStop(.075, '#ceeefa');
    halo.addColorStop(.2, 'rgba(112, 193, 222, .6)');
    halo.addColorStop(1, 'rgba(112, 193, 222, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(center.x - radius, center.y - radius, radius * 2, radius * 2);

    ctx.save();
    ctx.translate(center.x, center.y);
    ctx.lineWidth = Math.max(.6, pose.scale);
    for (let index = 0; index < 3; index += 1) {
      ctx.rotate((time * (.44 + index * .14) + index * 1.7) * (index % 2 ? -1 : 1));
      ctx.strokeStyle = index % 2 ? 'rgba(156, 233, 255, .76)' : 'rgba(251, 173, 137, .57)';
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * (.25 + .14 * index), radius * (.08 + .028 * index), 0, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  };
}
