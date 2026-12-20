/*
  Animated coach: a simple skeletal figure drawn in SVG, tweened between key poses.
  A pose is a set of joint points. "n" = near side (dark), "f" = far side (lighter).
  An animation is a list of [pose, seconds to move into it, seconds to hold it].
*/
const COACH_POSES = {
  // Wall drill, side view, facing a wall on the right. Body leaning ~45°.
  wallA: { // near knee driving up, far leg pushing
    head: [242, 132], neck: [230, 150], hip: [178, 208],
    nElbow: [250, 176], nHand: [270, 152], fElbow: [246, 172], fHand: [270, 146],
    nKnee: [214, 188], nAnkle: [206, 230], nToe: [220, 226],
    fKnee: [148, 238], fAnkle: [120, 262], fToe: [134, 270],
  },
  wallB: { // switched: far knee up, near leg pushing
    head: [242, 132], neck: [230, 150], hip: [178, 208],
    nElbow: [250, 176], nHand: [270, 152], fElbow: [246, 172], fHand: [270, 146],
    nKnee: [148, 238], nAnkle: [120, 262], nToe: [134, 270],
    fKnee: [214, 188], fAnkle: [206, 230], fToe: [220, 226],
  },
  wallSet: { // both feet down, the starting lean
    head: [242, 132], neck: [230, 150], hip: [178, 208],
    nElbow: [250, 176], nHand: [270, 152], fElbow: [246, 172], fHand: [270, 146],
    nKnee: [150, 236], nAnkle: [124, 262], nToe: [138, 270],
    fKnee: [146, 238], fAnkle: [116, 262], fToe: [130, 270],
  },
};

const COACH_ANIMS = {
  // Level 1: one switch, hold. Level 2/3: fast switches.
  wall1: [['wallSet', 0.3, 0.6], ['wallA', 0.25, 0.9], ['wallB', 0.18, 0.9], ['wallA', 0.18, 0.9], ['wallSet', 0.3, 0.4]],
  wall2: [['wallSet', 0.3, 0.5], ['wallA', 0.2, 0.15], ['wallB', 0.14, 0.15], ['wallA', 0.14, 0.15], ['wallB', 0.14, 0.7], ['wallSet', 0.3, 0.3]],
};

function makeCoach(svg, animName, opts = {}) {
  const ink = opts.ink || '#1a0d04', far = opts.far || '#6b4428';
  svg.setAttribute('viewBox', opts.viewBox || '50 50 250 250');
  svg.innerHTML = `
    <rect width="300" height="300" fill="${opts.bg || '#f26a1b'}"/>
    <path d="M0 272h300" stroke="${ink}" stroke-opacity=".25" stroke-width="4"/>
    <rect x="272" y="40" width="28" height="232" fill="${ink}" fill-opacity=".16"/>
    <rect x="272" y="40" width="5" height="232" fill="${ink}" fill-opacity=".28"/>
    <ellipse cx="170" cy="274" rx="70" ry="6" fill="#000" opacity=".15"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path class="c-fArm" stroke="${far}" stroke-width="12"/>
      <path class="c-fLeg" stroke="${far}" stroke-width="17"/>
      <path class="c-torso" stroke="${ink}" stroke-width="28"/>
      <path class="c-nLeg" stroke="${ink}" stroke-width="17"/>
      <path class="c-nArm" stroke="${ink}" stroke-width="12"/>
    </g>
    <circle class="c-head" r="15" fill="${ink}"/>`;
  const q = c => svg.querySelector('.' + c);
  const el = { fArm: q('c-fArm'), fLeg: q('c-fLeg'), torso: q('c-torso'), nLeg: q('c-nLeg'), nArm: q('c-nArm'), head: q('c-head') };
  const pts = (...a) => 'M' + a.map(p => p.join(' ')).join('L');
  const draw = P => {
    el.torso.setAttribute('d', pts(P.hip, P.neck));
    el.nArm.setAttribute('d', pts(P.neck, P.nElbow, P.nHand));
    el.fArm.setAttribute('d', pts(P.neck, P.fElbow, P.fHand));
    el.nLeg.setAttribute('d', pts(P.hip, P.nKnee, P.nAnkle, P.nToe));
    el.fLeg.setAttribute('d', pts(P.hip, P.fKnee, P.fAnkle, P.fToe));
    el.head.setAttribute('cx', P.head[0]); el.head.setAttribute('cy', P.head[1]);
  };
  const lerp = (a, b, t) => { const o = {}; for (const k in a) o[k] = [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t]; return o; };
  const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

  let anim = COACH_ANIMS[animName], speed = 1, raf = 0, t0 = 0, playing = true, pausedAt = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const total = () => anim.reduce((s, [, m, h]) => s + m + h, 0);
  const at = time => {
    let t = time % total(), prev = COACH_POSES[anim[anim.length - 1][0]];
    for (const [name, move, hold] of anim) {
      const P = COACH_POSES[name];
      if (t < move) return lerp(prev, P, ease(t / move));
      t -= move;
      if (t < hold) return P;
      t -= hold; prev = P;
    }
    return prev;
  };
  const frame = now => { draw(at((now - t0) / 1000 * speed)); raf = requestAnimationFrame(frame); };
  const api = {
    play() { if (still) return draw(COACH_POSES[anim[1][0]]); cancelAnimationFrame(raf); t0 = performance.now() - pausedAt; playing = true; raf = requestAnimationFrame(frame); },
    pause() { playing = false; pausedAt = performance.now() - t0; cancelAnimationFrame(raf); },
    toggle() { playing ? api.pause() : api.play(); return playing; },
    setSpeed(s) { const now = performance.now(), cur = (now - t0) * speed; speed = s; t0 = now - cur / s; },
    setAnim(n) { anim = COACH_ANIMS[n]; t0 = performance.now(); pausedAt = 0; },
    stop() { cancelAnimationFrame(raf); },
  };
  draw(COACH_POSES[anim[0][0]]);
  api.play();
  return api;
}
