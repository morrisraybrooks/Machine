/* vulva.js — the soft tissue that covers the clitoral complex, IN MILLIMETRES.
 *
 * Labia majora, labia minora, and the prepuce. Deliberately a SEPARATE
 * module from clitoris.js, and it exports nothing the fit check reads:
 * soft tissue is compliant, the check treats everything as rigid, so
 * putting labia into it would report hundreds of samples "through the
 * shell" - true geometrically, meaningless physically, and it would
 * drown the numbers that do matter. This is visual context only.
 *
 * LOCAL FRAME: shared with the clitoral complex, so the two can sit in
 * one group and be placed together.
 *   origin at the GLANS TIP.  +x lateral   +y superior   +z anterior
 *
 * The complex is the deep structure; this is what lies over it. The
 * bulbs sit at z -26 to -37, the labia at roughly z 0, so the labia are
 * some 30 mm superficial to them, which is where they belong.
 */

import * as THREE from 'three';

const V = (x,y,z)=>new THREE.Vector3(x,y,z);
const lerp = (a,b,t)=> a + (b-a)*t;
const clamp01 = x => Math.min(1, Math.max(0, x));

export const VDIMS = {
  /* Fatty outer folds. They run from the mons back to the perineum and
     meet anteriorly. Plump, so nearly round in section. */
  majora: {
    /* OUTSIDE the mouth, which is at z -16. These used to run z -8 to
       +2, so the fatty outer folds sat up inside the glass. They are
       what the rim presses AGAINST; only the minora are drawn in. */
    /* The buried part was the pad's inner-upper face at |x| 19-23,
       z -18..-2, pressing into the rim. Moved back about 8 mm so the
       rim sits BETWEEN the pads instead of inside them. */
    path:[[13,24,-28],[21,11,-24],[26,-6,-23],[27,-25,-23],
          [25,-45,-25],[19,-63,-29],[11,-79,-35]],
    width:[8,17,6], thick:[6,11.5,4.5],   // [front, middle, back]
    swell:1.10
  },
  /* Thin inner folds - no fat, so they are a FLANGE on a slim core, not
     a tube. A ruffled edge along their length is what makes them read
     as labia minora rather than as piping. */
  /* DRAWN INTO THE CUP.
   *
   * Measured, not assumed: in this frame the bore is centred near
   * (x 0, y 21) - not on the origin, because the complex is placed so
   * the GLANS sits on the bore axis and the engorged glans stands well
   * above the glans tip the frame is built on. It runs from z -16 at
   * the mouth to z +39 at the dome, radius about 13.
   *
   * The minora used to hang at y -57 to 20, entirely below it. Under
   * vacuum they do not hang: they are drawn up through the mouth and
   * plastered around the inside of the bore wall, which is why the path
   * now wraps - t = 0 is deep inside the cup, near the axis, and it
   * spirals out and down to the perineum at t = 1. The two sides wrap
   * from the flanks up over the top and meet, so between them they line
   * the bore.
   *
   * Width is a profile now, not one number: widest where the fold is
   * stretched across the bore, tapering to the perineal end.
   */
  minora: {
    /* Two burial zones, measured, not guessed:
       A - the descending part sat at z -25..-19, inside the shell's
           back rim at z -25.2. It is buried in the skirt. It belongs
           BEHIND the rim, where the cup presses on the body.
       B - the wrapped part reached radius 13.3 from the bore axis
           against a bore radius of 13, so the margin grazed through
           the cylinder. The wrapped path is pulled from radius 9 to 7,
           leaving the margin room inside the wall. */
    path:[[0.8,27.8,20],[3.1,27.1,10],[5.9,24.6,0],[7.0,20.8,-8],
          [8.4,15.2,-18],[9.8,2.0,-28],[9.4,-18.0,-30],
          [7.3,-36.0,-30],[4.3,-52.0,-31]],
    /* The residue was all zone B: radius reaching 14.0 against a bore
       of 13, because at radius 7 a half-width of 7 puts the margin at
       14. The fold plane is not truly tangent to the wall there, so
       its width pushes radially. Narrowed until 7 + half-width clears
       the wall. This costs frill width inside the cup - the honest
       trade for not being buried in it. */
    width:[4.0,5.5,4.5], thick:2.6,
    ruffle:0.44,                 // pronounced frill on the free margin
    swell:1.14
  },
  /* The prepuce. The minora split anteriorly: one leaf passes OVER the
     glans as the hood, the other under it as the frenulum. The hood
     matters for this cup - the glans is drawn 18 mm into the bore, and
     the hood has to go somewhere. */
  hood: {
    path:[[0,19,4],[0,13,9],[0,6,11],[0,0,9],[0,-5,5]],
    width:9.0, thick:2.8,
    ruffle:0.14,
    swell:1.08
  }
};

/* Deterministic pseudo-random from a pair of integers. */
function hash2(i, j, seed){
  let h = (i*374761393 + j*668265263 + seed*2246822519) | 0;
  h = (h ^ (h >> 13)) * 1274126177 | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

/* Soft irregularity, so the folds do not read as extruded plastic. */
function creases(amp, along = 17, seed = 5){
  return (t, a) => {
    const i = Math.floor(t*along), f = t*along - i;
    const s = f*f*(3-2*f);
    const n = lerp(hash2(i, 0, seed), hash2(i+1, 0, seed), s);
    const wrap = Math.sin(a*3.0 + t*9.0) * 0.4 + Math.sin(a*7.0) * 0.2;
    return amp * (n - 0.5 + wrap*0.5) * Math.sin(Math.PI*clamp01(t));
  };
}

/* THE SECTION OF A FLAT FOLD.
 *
 * A labium minus has no fat in it: it is a sheet. A bump on one side of
 * a round tube only ever makes a teardrop, which is why the first
 * attempt came out as two dark sausages.
 *
 * A lens section fixed that but went too far the other way: a lens is
 * symmetric, so the fold was an even ribbon with no root. A labium is a
 * WEDGE. It has body where it is attached and thins out to the free
 * margin, and that is the difference between a fold of tissue and a
 * strip of rubber.
 *
 * So the outline is defined as a wedge and the radius is SOLVED for,
 * rather than written down: given the direction, bisect for the
 * furthest point still inside. A closed form would need the outline to
 * be an ellipse, which is the shape being avoided.
 *
 *   u = 0  the attached root, full thickness
 *   u = 1  the free margin, thin and frilled
 */
function foldSection(width, thick, ruffle, phase, seed = 9, flip = 1){
  return (t, a) => {
    const b = a + phase * Math.PI/2;
    /* Two scales of wander on the width. One alone gives an even
       scallop that reads as a machined edge; the coarse wave gives the
       lobes, the fine one breaks them up. */
    const wob = (n, k) => {
      const i = Math.floor(t*n), f = t*n - i, sm = f*f*(3-2*f);
      return lerp(hash2(i, k, seed), hash2(i+1, k, seed), sm) - 0.5;
    };
    /* Only ROUND OFF the two ends. A sine over the whole length pinched
       the fold to nothing well before its tip, which is wrong once the
       width is a profile in its own right - the fold is widest where it
       is stretched across the bore, not at its midpoint. */
    const cap = Math.min(1, clamp01(t)/0.05) * Math.min(1, clamp01(1-t)/0.05);
    /* Coarse lobes first, fine break-up second. At 11 and 27 the lobes
       were too small to read at all - the margin just looked slightly
       rough. A labium's frill is a few big scallops, not a texture. */
    const w0 = (typeof width === 'function') ? width(t) : width;
    const W = Math.max(thick*1.2,
                       w0 * (1 + ruffle*(wob(6,1)*1.5 + wob(17,2)*0.5))
                          * (0.45 + 0.55*Math.sqrt(cap)));
    const c = Math.cos(b) * flip, sn = Math.sin(b);

    const half = x => {
      const u = clamp01((x/W + 1) / 2);
      return thick * Math.pow(1 - u, 0.75) * Math.pow(1 - u*0.08, 0.5);
    };
    const inside = r => {
      const x = r*c, y = r*sn;
      return Math.abs(x) <= W && Math.abs(y) <= half(x);
    };
    let lo = 0, hi = W * 1.02;
    if (inside(hi)) return hi;
    for (let i = 0; i < 18; i++){
      const mid = (lo + hi) / 2;
      if (inside(mid)) lo = mid; else hi = mid;
    }
    return lo;
  };
}

function tube(points, radiusAt, seg, radial, detail){
  const curve = new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
  const geo = new THREE.TubeGeometry(curve, seg, 1, radial, false);
  const pos = geo.attributes.position, nrm = geo.attributes.normal;
  const v = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i=0;i<pos.count;i++){
    const t = Math.floor(i/(radial+1)) / seg;
    const a = (i % (radial+1)) / radial * Math.PI * 2;
    v.fromBufferAttribute(pos,i); n.fromBufferAttribute(nrm,i);
    let r = radiusAt(t);
    if (detail) r += detail(t, a);
    v.addScaledVector(n, r - 1);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/* three radii along the length: front, middle, back */
const taper = ([a,b,c]) => t => t < 0.5 ? lerp(a,b,t*2) : lerp(b,c,(t-0.5)*2);

/* Which way the flanges face. Set by measuring, not by reasoning about
   the tube's frame. */
/* Which end of the wedge is the attached root: +1 or -1, set by
   looking, like the phases. */
export const MINORA_FLIP = 1;
export const HOOD_FLIP   = 1;

export const MAJORA_PHASE = 0;
export const MINORA_PHASE = 1;
export const HOOD_PHASE   = 0;

export function buildVulva(){
  const group = new THREE.Group();
  const gMajora = new THREE.Group();
  const gMinora = new THREE.Group();
  group.add(gMajora, gMinora);

  const matSkin = new THREE.MeshPhysicalMaterial({
    color:0xc98a76, roughness:0.62, metalness:0,
    sheen:0.6, sheenColor:0xe8b9a6, sheenRoughness:0.7,
    clearcoat:0.12, clearcoatRoughness:0.7,
    transmission:0.12, thickness:18, ior:1.39,
    attenuationColor:new THREE.Color(0x8c3a30), attenuationDistance:16 });

  /* The minora are mucosa, not skin: wetter, darker, more translucent
     because they are thin. */
  const matMucosa = new THREE.MeshPhysicalMaterial({
    color:0xa8606a, roughness:0.28, metalness:0,
    sheen:0.9, sheenColor:0xd98f96, sheenRoughness:0.35,
    clearcoat:0.6, clearcoatRoughness:0.25,
    transmission:0.34, thickness:5, ior:1.37,
    attenuationColor:new THREE.Color(0x7d2435), attenuationDistance:7,
    side:THREE.DoubleSide });

  const scales = [];
  const meshes = [];
  const add = (geo, mat, g, swell)=>{
    const m = new THREE.Mesh(geo, mat);
    g.add(m); meshes.push(m);
    scales.push({ obj:m, a:m.scale.clone(), b:m.scale.clone().multiplyScalar(swell) });
    return m;
  };

  /* ---- labia majora ---- */
  [1,-1].forEach(sd=>{
    const d = VDIMS.majora;
    const path = d.path.map(([x,y,z])=>[sd*x,y,z]);
    const W = taper(d.width), T = taper(d.thick);
    const sec = (t,a)=>{
      const b = a + MAJORA_PHASE * Math.PI/2;
      const c = Math.cos(b), sn = Math.sin(b), w = W(t), th = T(t);
      return (w*th) / Math.sqrt((th*c)*(th*c) + (w*sn)*(w*sn));
    };
    const cr = creases(1.1, 15, 3+sd);
    add(tube(path, ()=>0, 120, 48, (t,a)=> sec(t,a) + cr(t,a)),
        matSkin, gMajora, d.swell);
  });

  /* ---- labia minora ---- */
  [1,-1].forEach(sd=>{
    const d = VDIMS.minora;
    const path = d.path.map(([x,y,z])=>[sd*x,y,z]);
    const sec = foldSection(taper(d.width), d.thick, d.ruffle, MINORA_PHASE, 9+sd, MINORA_FLIP);
    const cr  = creases(0.30, 21, 11+sd);
    add(tube(path, ()=>0, 180, 64, (t,a)=> sec(t,a) + cr(t,a)),
        matMucosa, gMinora, d.swell);
  });

  /* ---- prepuce ---- */
  {
    const d = VDIMS.hood;
    const sec = foldSection(d.width, d.thick, d.ruffle, HOOD_PHASE, 13, HOOD_FLIP);
    const cr  = creases(0.3, 13, 17);
    add(tube(d.path, ()=>0, 120, 56, (t,a)=> sec(t,a) + cr(t,a)),
        matMucosa, gMinora, d.swell);
  }

  const colA = { s: matSkin.color.clone(), m: matMucosa.color.clone() };
  const colB = { s: new THREE.Color(0xbd7466), m: new THREE.Color(0x92414f) };

  /* Engorged soft tissue darkens and fills, the same as the erectile
     tissue, and for the same reason: it is full of blood and passes
     less light. */
  function applySwell(t){
    const e = clamp01(t); const k = e*e*(3-2*e);
    scales.forEach(s=> s.obj.scale.copy(s.a).lerp(s.b, k));
    matSkin.color.copy(colA.s).lerp(colB.s, k);
    matMucosa.color.copy(colA.m).lerp(colB.m, k);
    matMucosa.transmission = lerp(0.34, 0.22, k);
    matMucosa.attenuationDistance = lerp(7, 4.2, k);
  }
  applySwell(0);

  return { group, groups:{ majora:gMajora, minora:gMinora }, meshes, applySwell };
}
