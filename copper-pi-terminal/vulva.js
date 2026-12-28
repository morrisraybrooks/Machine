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
    path:[[13,24,-8],[21,11,-1],[26,-6,2],[27,-25,1],[25,-45,-3],[19,-63,-10],[11,-79,-19]],
    width:[8,17,6], thick:[6,11.5,4.5],   // [front, middle, back]
    swell:1.10
  },
  /* Thin inner folds - no fat, so they are a FLANGE on a slim core, not
     a tube. A ruffled edge along their length is what makes them read
     as labia minora rather than as piping. */
  minora: {
    path:[[6,13,3],[11,3,7],[13,-12,7],[12,-28,4],[9,-45,-2],[5,-57,-11]],
    width:10.5, thick:2.2,       // a sheet: wide across, thin through
    ruffle:0.30,                 // depth of the frill on the free margin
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
 * A labium minus has no fat in it: it is a sheet. The first attempt
 * added a bump to one side of a round tube, which only ever makes a
 * teardrop - the minora came out as two dark sausages.
 *
 * A fold needs a LENS section: wide across the fold, thin through it.
 * So this returns the whole radius, as an ellipse in the tube's own
 * frame, rather than something added to a circle. `phase` turns the
 * long axis, because the tube's frame decides where a = 0 points and
 * that is measured, not reasoned about.
 *
 * The width wanders along the length, and that wander is the frill:
 * it is the free margin of the fold that ruffles, which is why the
 * variation belongs to the width and not to the thickness.
 */
function foldSection(width, thick, ruffle, phase, seed = 9){
  return (t, a) => {
    const b = a + phase * Math.PI/2;
    const i = Math.floor(t*23), f = t*23 - i;
    const sm = f*f*(3-2*f);
    const n = lerp(hash2(i, 1, seed), hash2(i+1, 1, seed), sm);
    const ends = Math.sin(Math.PI * clamp01(t)) ** 0.55;
    const W = Math.max(thick, width * (1 + ruffle*(n-0.5)*2) * ends);
    const c = Math.cos(b), sn = Math.sin(b);
    return (W*thick) / Math.sqrt((thick*c)*(thick*c) + (W*sn)*(W*sn));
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
export const MAJORA_PHASE = 0;
export const MINORA_PHASE = 0;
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
    const sec = foldSection(d.width, d.thick, d.ruffle, MINORA_PHASE, 9+sd);
    const cr  = creases(0.35, 21, 11+sd);
    add(tube(path, ()=>0, 160, 56, (t,a)=> sec(t,a) + cr(t,a)),
        matMucosa, gMinora, d.swell);
  });

  /* ---- prepuce ---- */
  {
    const d = VDIMS.hood;
    const sec = foldSection(d.width, d.thick, d.ruffle, HOOD_PHASE, 13);
    const cr  = creases(0.3, 13, 17);
    add(tube(d.path, ()=>0, 110, 52, (t,a)=> sec(t,a) + cr(t,a)),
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
