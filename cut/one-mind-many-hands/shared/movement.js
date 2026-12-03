// The WanJu Bot calibre: one 3D watch movement reused across the film.
// "One mind" = the centre wheel; "many hands" = the four agent wheels meshing around it.
import { THREE, makeGear, makeBalance, hairspringGeometry, escapeWheelGeometry, plateGeometry, slabGeometry, makeScrew, addCadEdges, tickAngle, MINT } from './three-stage.js';

export const AGENT_ANGLES = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
export const AGENT_DIST = 171;

export function buildMovement(M, { withBezel = true, withPlate = true, cadEdges = true } = {}) {
  const root = new THREE.Group();
  const L = {};

  // Layer 0 — perlage-textured dark gunmetal main plate with jewel holes
  if (withPlate) {
    L.plate = new THREE.Group();
    const p = new THREE.Mesh(plateGeometry(318, 14, [[0, 0, 22], [205, -150, 30], [-210, 160, 26]]), M.gunmetal);
    p.receiveShadow = true; p.castShadow = true;
    if (cadEdges) addCadEdges(p, 0xa0a8b0, 0.16, 30);
    L.plate.add(p);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const s = makeScrew(M, 8.5, i % 2 ? 'steel' : 'gold');
      s.position.set(Math.cos(a) * 288, Math.sin(a) * 288, 8);
      s.rotation.z = a * 3;
      L.plate.add(s);
    }
    root.add(L.plate);
  }

  // Layer 1 — barrel (mainspring) wheel, blackened brushed steel
  L.barrel = makeGear(M, { teeth: 84, radius: 168, thickness: 12, spokes: 6, mat: 'gunmetal', rimRatio: 0.82 });
  if (cadEdges) addCadEdges(L.barrel.userData.mesh, 0xa0a8b0, 0.18, 28);
  root.add(L.barrel);

  // Layer 2 — One Mind centre wheel (sunray steel) + 4 agent wheels (dark rhodium + brushed steel, razor-thin mint telemetry ring — ZERO plastic turquoise!)
  L.mind = new THREE.Group();
  L.center = makeGear(M, { teeth: 60, radius: 120, thickness: 9, spokes: 5, mat: 'steel', mintRing: true });
  if (cadEdges) addCadEdges(L.center.userData.mesh, 0xffffff, 0.22, 26);
  L.mind.add(L.center);
  L.agents = AGENT_ANGLES.map((a, i) => {
    const g = makeGear(M, { teeth: 30, radius: 62, thickness: 8, spokes: 4, mat: i % 2 === 0 ? 'mintMetal' : 'brushed', mintRing: i % 2 === 0 });
    if (cadEdges) addCadEdges(g.userData.mesh, i % 2 === 0 ? 0x1effd8 : 0xc2cbd4, 0.24, 26);
    g.position.set(Math.cos(a) * AGENT_DIST, Math.sin(a) * AGENT_DIST, 0);
    L.mind.add(g);
    return g;
  });
  L.core = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), M.mint);
  L.core.position.z = 10;
  L.mind.add(L.core);
  root.add(L.mind);

  // Layer 3 — escapement + balance (authentic satin horological brass)
  L.escRoot = new THREE.Group();
  L.escape = new THREE.Mesh(escapeWheelGeometry(58, 5), M.brass);
  L.escape.castShadow = true;
  L.escape.position.set(-150, 118, 0);
  L.balance = makeBalance(M, 84);
  L.balance.position.set(120, -120, 0);
  L.spring = new THREE.Mesh(hairspringGeometry(7, 9, 62, 0.85), M.gold);
  L.spring.position.set(120, -120, 6);
  L.escRoot.add(L.escape, L.balance, L.spring);
  root.add(L.escRoot);

  // Layer 4 — Côtes-de-Genève brushed titanium bridge (clean, zero chunky 3D text!)
  L.bridge = new THREE.Group();
  const br = new THREE.Mesh(slabGeometry(560, 68, 10, 32), M.titanium);
  br.castShadow = true;
  br.rotation.z = -0.62;
  if (cadEdges) addCadEdges(br, 0xe4eaf0, 0.25, 25);
  L.bridge.add(br);
  for (const x of [-230, 230]) {
    const s = makeScrew(M, 9.5, 'steel');
    s.position.set(x * Math.cos(-0.62), x * Math.sin(-0.62), 7);
    L.bridge.add(s);
  }
  // Hairline mint optical index bar inset on bridge
  const slit = new THREE.Mesh(new THREE.BoxGeometry(190, 2.2, 2), M.mint);
  slit.rotation.z = -0.62; slit.position.z = 6;
  L.bridge.add(slit);
  root.add(L.bridge);

  // Layer 5 — matte black steel bezel with crisp 60 ticks & hairline mint inner ring
  if (withBezel) {
    L.bezel = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(326, 1.6, 10, 200), M.mint);
    L.bezel.add(ring);
    const outer = new THREE.Mesh(new THREE.TorusGeometry(346, 8, 16, 200), M.blackSteel);
    outer.scale.z = 1.4;
    L.bezel.add(outer);
    const tickGeo = new THREE.BoxGeometry(2.2, 14, 2.5);
    const majGeo = new THREE.BoxGeometry(4.5, 28, 3.2);
    const ticks = new THREE.InstancedMesh(tickGeo, M.steel, 48);
    const majors = new THREE.InstancedMesh(majGeo, M.mint, 12);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s1 = new THREE.Vector3(1, 1, 1);
    let ti = 0, mi = 0;
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const major = i % 5 === 0;
      const r = major ? 302 : 308;
      q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), a - Math.PI / 2);
      m4.compose(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0), q, s1);
      if (major) majors.setMatrixAt(mi++, m4); else ticks.setMatrixAt(ti++, m4);
    }
    L.bezel.add(ticks, majors);
    root.add(L.bezel);
  }

  return { root, L };
}

/**
 * Pose the movement from song time alone.
 * spin: centre-wheel angle (rad). explode: 0 assembled … 1 fully exploded along Z.
 * beat: song beats (t * 2) for the escapement tick. spread: agent wheels pushed outward (0..1).
 */
export function poseMovement(mv, { spin = 0, explode = 0, beat = 0, gap = 70, spread = 0, osc = 0 } = {}) {
  const L = mv.L;
  const z = k => k * gap * explode;
  if (L.plate) L.plate.position.z = z(-2.2) - 12;
  L.barrel.position.set(-40, -30, z(-1.2) - 2);
  L.barrel.rotation.z = -spin * (60 / 84) * 0.5;
  L.mind.position.z = z(0) + 10;
  L.center.rotation.z = spin;
  L.agents.forEach((g, i) => {
    const a = AGENT_ANGLES[i];
    const d = AGENT_DIST + spread * 150;
    g.position.set(Math.cos(a) * d, Math.sin(a) * d, spread * 40 * Math.sin(i * 1.7));
    g.rotation.z = -spin * (60 / 30) + Math.PI / 30 + a * 2;
  });
  L.escRoot.position.z = z(1.1) + 20;
  L.escape.rotation.z = tickAngle(beat);
  L.balance.rotation.z = Math.sin(osc) * 0.9;
  L.spring.rotation.z = Math.sin(osc) * 0.5;
  const br = 1 + Math.sin(osc) * 0.04;
  L.spring.scale.set(br, br, 1);
  L.bridge.position.z = z(2.1) + 32;
  if (L.bezel) L.bezel.position.z = z(3.0) + 40;
}
