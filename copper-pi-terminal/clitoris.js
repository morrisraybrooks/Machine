/* clitoris.js — the clitoral complex, parametric, IN MILLIMETRES.
 *
 * Replaces the stylised blobs traced off an illustration. Shapes and sizes
 * follow the usual descriptive anatomy:
 *   - glans: small, 6-10 mm across, the only external part
 *   - body (corpus): ~25-30 mm, running up and back to bend at the GENU
 *     under the pubic symphysis — the bend the old model simply lacked
 *   - crura: long (60-80 mm), tapering, diverging along the ischiopubic rami
 *   - vestibular bulbs: SMOOTH elongated erectile masses flanking the
 *     vestibule, thickest low down — not the grape clusters the drawing
 *     stylised them into
 * Overall it is a wishbone, not a cluster of spheres.
 *
 * LOCAL FRAME: origin at the GLANS TIP.
 *   +x lateral   +y superior   +z anterior (out of the body)
 * So translating the group puts the glans tip exactly where you want it.
 *
 * Engorgement is girth, not length: erectile tissue fills, it does not grow
 * limbs. Radii roughly 1.5-1.7x; lengths essentially unchanged.
 */

import * as THREE from 'three';

const V = (x,y,z)=>new THREE.Vector3(x,y,z);

/* All dimensions in mm. r = [flaccid, engorged] radii. */
export const DIMS = {
  /* Cross-section is circular (x = y) so swelling cannot make it oval:
     the glans must get bigger, not distorted. It swells more in length
     than girth, and is sized to approach the bore without filling it -
     at 110% it reaches about 16.3 mm across inside a 20 mm bore. */
  glans:  { centre:[0,0,-4.2], semi:[4.0,4.0,4.8], swell:[1.85,1.85,2.05],
            pivot:[0,0,-8.0], pivotErect:[0.0,9.7,4.68] },

  /* The body CHANGES SHAPE, it does not just thicken. At rest it curves
     back and down under the hood; erect it straightens and stands proud,
     projecting forward instead of tucking under. The genu stays put -
     it is anchored at the symphysis - so all the travel is at the free
     end, which swings forward and up. */
  body:   { path:[[0,0,-7.5],[0,5.5,-10.5],[0,11.5,-15.5],[0,16,-21],[0,18,-26]],
            pathErect:[[0,9.77,5.17],[0,12.21,-1.8],[0,14.99,-9.83],[0,17.19,-18.28],[0,18.0,-26.0]],
            r:[[4.0,5.5],[6.5,8.5]] },          // [tip r, genu r] per state

  /* The crura follow the cup's two leg channels, which were measured from
     Shell.stl: centreline x ~ +-33, running ~90 mm in y. They flare out
     from the genu, then run down the channel rather than cutting across
     it diagonally, which left the legs empty. ~90 mm is the long end of
     the usual 50-90 mm range, so this is the cup telling us what it was
     designed around. */
  /* Crura follow the cup's leg channel, which was MEASURED rather than
     guessed: for each height the leg's own surface vertices (x > 12) were
     taken as a slab, their centroid giving the channel centre and their
     10th-percentile radius the inner wall. Those centres, converted from
     shell coordinates into this frame (complex origin sits at shell
     0, 87.5, 32.3), are the path below. It stops about 80 mm along, which
     keeps the crus inside the usual 50-90 mm range instead of running the
     full length of the channel. Measured inner radius of the channel runs
     4.5 mm at the top to about 10 mm lower down, so the crus is kept
     thinner than the earlier guess to clear it. */
  /* The old path hooked: it bulged ~17 mm anterior at mid-crus and then
     curled back in, which read as a kink rather than a limb. A crus is a
     single smooth arc off the genu - diverging laterally while descending,
     with only a gentle anterior bow where it rides the pubic arch, and
     tips that taper slightly back toward the midline. Monotone in y,
     one turning point in x, 9 mm of bow in z. */
  crus:   { path:[[0,18,-26],[11,17.6,-24.6],[20,15.4,-22.8],[26.5,11.2,-21],
                  [30.8,5.4,-19.4],[33.4,-1.6,-18.2],[34.6,-9.2,-17.6],
                  [34.4,-17,-17.8],[32.6,-25,-18.8],[29.5,-32,-20.6]],
            r:[[5.0,2.2],[7.5,3.4]] },
  bulb:   { path:[[16,4,-26],[21,-5,-31],[25,-15,-35],[26,-26,-37],[24,-37,-37]],
            prof:[[0.42,1.0,0.62],[0.42,1.0,0.66]],   // shape along length
            rmax:[7.0,12.0] }
};

/* Surface detail.
   Driven by the SURFACE parameters (t along the length, a around it),
   never by world position — so a lobe stays on the same patch of tissue
   as it swells, instead of crawling across it. */

/* Deterministic pseudo-random from a pair of integers: the same seed
   always gives the same tissue, so a reload cannot reshuffle it. */
function hash2(i, j, seed){
  let h = (i*374761393 + j*668265263 + seed*2246822519) | 0;
  h = (h ^ (h >> 13)) * 1274126177 | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

/* Seeds on a jittered grid over the surface, spaced `step` MILLIMETRES
   apart: even coverage, irregular placement. Shared by the lobulation
   and the vessels so both sit in the same surface metric. */
function scatter(radiusAt, length, step, seed, jitter = 0.45){
  const seeds = [];
  const nT = Math.max(2, Math.round(length / step));
  for (let j = 0; j < nT; j++){
    const tC   = (j + 0.5) / nT;
    const circ = 2 * Math.PI * Math.max(0.5, radiusAt(tC));
    const nA   = Math.max(3, Math.round(circ / step));
    for (let i = 0; i < nA; i++){
      seeds.push({
        t: tC + (hash2(i, j, seed) - 0.5) * jitter / nT,
        a: (i + 0.5 + (hash2(i, j, seed + 101) - 0.5) * jitter) / nA * Math.PI * 2,
        h: hash2(i, j, seed + 211)
      });
    }
  }
  return seeds;
}

/* Squared distance along the SURFACE, in mm: the angular gap times the
   local radius, and the length gap times the length. */
function surfDist2(t, a, rr, s, length){
  let da = a - s.a;
  da = Math.atan2(Math.sin(da), Math.cos(da));       // shortest way round
  const dx = da * rr, dy = (t - s.t) * length;
  return dx*dx + dy*dy;
}

/* A VEIN NETWORK, as over the crura.
 *
 * The old relief was a product of sines. Sines cannot make a network:
 * they give a regular criss-cross that reads as braiding, and every
 * strand runs forever in the same direction. Vessels branch, meet at
 * junctions and enclose irregular islands of tissue.
 *
 * What does have exactly that topology is the set of BOUNDARIES between
 * scattered cells. For each point take the two nearest seeds: the
 * difference of those distances falls to zero precisely on the boundary
 * between their territories, and those boundaries form one connected,
 * branching, irregular web. Raise the surface where the difference is
 * small and the web becomes cords lying ON the tissue.
 *
 * Purely additive - veins stand proud, they do not cut in - so the
 * amplitude is kept small and its effect on the fit is checked.
 */
function vessels(radiusAt, length, amp, cell, seed = 29, web = null){
  /* Nearly a full cell of jitter. At the lobes' gentle 0.45 the cell
     rows stayed legible and the web came out banded, like rings round
     the limb, instead of wandering. */
  /* The NUMBER of cells follows the girth and length they are sown on, so
     two builds of one part have to be sown on the same ones. `web` is
     that shared shape; without it the resting and engorged builds get
     different vessels, and the colour, baked once, matches only one. */
  const seeds = scatter(web ? web.radiusAt : radiusAt, web ? web.length : length,
                        cell, seed, 0.95);
  /* A cord must be THIN next to its cell, or the raised strips meet and
     the surface reads as cracked mud rather than vessels on tissue. */
  const w = cell * 0.085;                // half-width of a cord, in mm

  /* Returns the cord at a point: how far it lifts the surface, how
     strongly it is a cord at all (1 on the crest, 0 at the rim), and
     whether it is an artery or a vein.
     The class belongs to the CORD, not to the point - it is drawn from
     the pair of cells the cord divides, so a vessel keeps one identity
     from end to end instead of changing colour along its length. */
  const NONE = { d: 0, w: 0, artery: false };
  return (t, a) => {
    const rr = Math.max(0.5, radiusAt(t));
    let f1 = Infinity, f2 = Infinity, i1 = -1, i2 = -1;
    for (let k = 0; k < seeds.length; k++){
      const d = surfDist2(t, a, rr, seeds[k], length);
      if (d < f1){ f2 = f1; i2 = i1; f1 = d; i1 = k; }
      else if (d < f2){ f2 = d; i2 = k; }
    }
    const edge = Math.sqrt(f2) - Math.sqrt(f1);      // 0 on a cell boundary
    if (edge >= w) return NONE;
    /* Semicircular section, so the cord reads as a round vessel LYING
       on the tissue. A smoothstep ridge has a flat top and a hard rim,
       which catches the light as a crease - the cracked look again. */
    const u = edge / w;
    const k = Math.sqrt(Math.max(0, 1 - u*u));
    const fade = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.35;
    const lo = Math.min(i1, i2), hi = Math.max(i1, i2);
    return { d: amp * fade * k, w: k, artery: hash2(lo, hi, seed + 7) < 0.45 };
  };
}

/* Tint for a vertex, as a MULTIPLIER on the material colour. White
   leaves the tissue as it is; the cords darken toward red or blue in
   proportion to how much of a cord the point is. Multiplying rather
   than replacing is what keeps the engorgement colour shift working -
   the material still reddens underneath, and the vessels ride on it. */
/* A multiplier may go ABOVE 1. It has to: the tissue underneath is
   pink, and no multiplier at or below 1 can make a pink base read blue
   - it only ever makes it a muted grey-purple. Lifting the blue channel
   past 1 is what gives the veins their colour. */
const ARTERY = [1.38, 0.26, 0.26];
const VEIN   = [0.36, 0.46, 1.60];
function cordTint(v, out){
  const tint = v.artery ? ARTERY : VEIN;
  const k = v.w * v.w;                   // keep the rim clean, colour the crest
  out[0] = 1 + (tint[0] - 1) * k;
  out[1] = 1 + (tint[1] - 1) * k;
  out[2] = 1 + (tint[2] - 1) * k;
  return out;
}

/* THE MEDIAN GROOVE between the two corpora cavernosa.
 *
 * In the reference the body is plainly paired: two rounded bodies side
 * by side with a furrow between them, converging to the glans. Ours was
 * one smooth tube.
 *
 * Cutting it into two tubes would change the envelope and put the cup
 * fit back in question, so this is a groove instead: a furrow along the
 * midline, INWARD ONLY. Nothing moves outward, so the fit cannot get
 * worse - at worst it gains clearance.
 *
 * `phase` picks which pair of sides the furrow runs down, because the
 * tube's own frame decides where a = 0 points and that is not something
 * to guess at: 0 puts it at a = 0 and pi, 1 at a = pi/2 and 3pi/2.
 */
function groove(depth, width, phase = 0, from = 0.04, to = 0.92){
  const w = width;
  return (t, a) => {
    const b = a + phase * Math.PI / 2;
    const d0 = Math.abs(Math.atan2(Math.sin(b),        Math.cos(b)));
    const d1 = Math.abs(Math.atan2(Math.sin(b-Math.PI), Math.cos(b-Math.PI)));
    const cut = Math.exp(-(d0/w)*(d0/w)) + Math.exp(-(d1/w)*(d1/w));
    /* Dies away at both ends: the groove belongs to the paired body,
       not to the genu where they have already fused, nor to the neck
       where the glans takes over. */
    const u = (t - from) / (to - from);
    if (u <= 0 || u >= 1) return 0;
    const fade = Math.sin(Math.PI * u) ** 0.7;
    return -depth * fade * Math.min(1, cut);
  };
}

/* Mulberry lobulation, as on the vestibular bulbs.
 *
 * Value noise cannot make this shape. Noise is a smooth field, so
 * thresholding it gives ridges and streaks that run with the grid - the
 * bulbs read as braided or ribbed. The reference is not a field at all:
 * it is a PACKING OF SPHERES, each lobe readable on its own, with a
 * crease where two meet.
 *
 * So scatter actual lobes and take their union. Seeds sit on a jittered
 * grid in (t, a) - even coverage, irregular spacing - and each carries
 * its own radius. The displacement at a point is the tallest spherical
 * cap covering it, which gives round bumps and a sharp valley on the
 * join, exactly as in the illustration.
 *
 * Distances are measured in MILLIMETRES ON THE SURFACE, not in
 * parameter space: the angular gap is multiplied by the local radius and
 * the length gap by the bulb's length. Without that the lobes stretch
 * into ovals wherever the bulb is thin, which is the same streaking in
 * another form.
 *
 * The result is centred on zero (the -0.5), so the lobes sit half proud
 * and half sunk into the nominal surface. A purely additive bump would
 * grow the bulb's envelope and put the cup fit out.
 */
function mulberry(radiusAt, length, hMax, lobeR, seed = 11){
  /* Spacing is the whole game. At first the lobes were sown 1.55 radii
     apart while reaching up to 1.37 radii, so each one covered its
     neighbours twice over; their union was smooth again and the bulb
     went back to looking ribbed. Lobes have to sit about TOUCHING -
     centres ~2 radii apart, radii varying only a little - or there is
     no valley between them to read as a crease. */
  const seeds = scatter(radiusAt, length, lobeR * 1.9, seed)
    .map(s => ({ ...s, r: lobeR * (0.80 + s.h * 0.40) }));
  return (t, a) => {
    const rr = Math.max(0.5, radiusAt(t));
    let best = 0;
    for (let k = 0; k < seeds.length; k++){
      const s = seeds[k];
      const d2 = surfDist2(t, a, rr, s, length), r2 = s.r * s.r;
      if (d2 >= r2) continue;
      const cap = Math.sqrt(r2 - d2) / s.r;          // 1 at the centre, 0 at the rim
      if (cap > best) best = cap;
    }
    /* Biased DOWN rather than centred. The old value noise was smoothed
       twice, so it almost never reached its own peak and the bulb sat
       well inside its nominal radius. A union of spheres reaches full
       height at EVERY lobe centre, so centring it on zero pushed the
       surface out by about a millimetre and took the shell clearance
       from 1.3 mm to 0.3 mm. Sinking the field by 0.62 instead of 0.5
       puts that back. It costs nothing to look at: the relief is the
       peak-to-valley height, which is unchanged - only where the whole
       field sits relative to the nominal surface moves. */
    const fade = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.5;
    return hMax * fade * (best - 0.75);
  };
}

/* tube with an arbitrary radius profile along its length */
function tubeGeo(points, radiusAt, seg=72, radial=22, detail=null, colorAt=null){
  const curve = new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
  const geo = new THREE.TubeGeometry(curve, seg, 1, radial, false);
  const pos = geo.attributes.position, nrm = geo.attributes.normal;
  const v = new THREE.Vector3(), n = new THREE.Vector3();
  const col = colorAt ? new Float32Array(pos.count*3) : null;
  const rgb = [1,1,1];
  for (let i=0;i<pos.count;i++){
    const t = Math.floor(i/(radial+1)) / seg;
    const a = (i % (radial+1)) / radial * Math.PI * 2;
    v.fromBufferAttribute(pos,i); n.fromBufferAttribute(nrm,i);
    let r = radiusAt(t);
    if (detail) r += detail(t, a);
    v.addScaledVector(n, r - 1);
    pos.setXYZ(i, v.x, v.y, v.z);
    if (col){ colorAt(t, a, rgb);
      col[i*3] = rgb[0]; col[i*3+1] = rgb[1]; col[i*3+2] = rgb[2]; }
  }
  if (col) geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}

const lerp = (a,b,t)=> a + (b-a)*t;

/* smooth teardrop: thin at the top, fat low, rounded off at the tail */
function teardrop(rmax, prof){
  const [top, mid, tail] = prof;
  return t => {
    const s = t < 0.55 ? lerp(top, mid, t/0.55)
                       : lerp(mid, tail, (t-0.55)/0.45);
    return rmax * s * Math.sin(Math.PI * Math.min(1, 0.12 + t*0.92)) ** 0.35;
  };
}

/* fine skin grain — a little surface noise so the sheen has something to catch */
function grainTexture(size = 512){
  const c = document.createElement('canvas'); c.width = c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  let seed = 20261227;
  const rnd = ()=> (seed = (seed*1103515245 + 12345) & 0x7fffffff, seed/0x7fffffff);
  for (let i=0;i<size*size;i++){
    const v = 108 + rnd()*94;
    img.data[i*4] = img.data[i*4+1] = img.data[i*4+2] = v;
    img.data[i*4+3] = 255;
  }
  ctx.putImageData(img,0,0);
  /* blur by bouncing through a smaller canvas, so the grain is soft not sharp */
  const s2 = document.createElement('canvas'); s2.width = s2.height = size/5;
  const c2 = s2.getContext('2d'); c2.imageSmoothingEnabled = true;
  c2.drawImage(c,0,0,size/5,size/5);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(s2,0,0,size,size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4,4);
  return tex;
}

/* Which way round the body's furrow runs; set by looking, not by
   reasoning about the tube's frame. */
export let BODY_GROOVE_PHASE = 1;

export function buildClitoris(materials){
  const group = new THREE.Group();
  const gErectile = new THREE.Group();
  const gBulbs    = new THREE.Group();
  group.add(gErectile, gBulbs);
  const tissue = [];
  /* Separated because the cup treats them differently: the glans and
     shaft are drawn INTO the bore; the crura and bulbs stay outside it,
     under the shell. */
  const parts = { glansShaft: [], crura: [], bulbs: [] };
  const pairs = [];     // {geo, a, b} vertex buffers to lerp
  const scales = [];    // {obj, a, b}

  const grain = grainTexture();
  /* TRANSLUCENCY.
   * Erectile tissue is lit from within: light enters, scatters through
   * a few millimetres of blood, and comes back coloured. An opaque
   * material with a sheen can only ever look like painted rubber.
   *
   * transmission lets light through; thickness and attenuation decide
   * what happens to it on the way. attenuationColor is NOT the colour
   * you see - it is what survives attenuationDistance of travel, so it
   * is set to deep blood red and the short distance does the rest. Too
   * long a distance and the tissue goes to glass.
   *
   * ior 1.38 is roughly soft tissue; glass is 1.5 and reads wrong.
   */
  const matErectile = materials?.erectile ?? new THREE.MeshPhysicalMaterial({
    color:0xd98a9c, roughness:0.38, metalness:0, vertexColors:true,
    sheen:1.0, sheenColor:0xffb3c2, sheenRoughness:0.45,
    clearcoat:0.55, clearcoatRoughness:0.38,
    transmission:0.40, thickness:13, ior:1.38,
    attenuationColor:new THREE.Color(0x8e1a26), attenuationDistance:11,
    bumpMap:grain, bumpScale:0.035 });
  const matBulb = materials?.bulb ?? new THREE.MeshPhysicalMaterial({
    color:0x9c6a9e, roughness:0.3, metalness:0, vertexColors:true,
    sheen:1.0, sheenColor:0xd79ad2, sheenRoughness:0.35,
    clearcoat:0.72, clearcoatRoughness:0.26,
    transmission:0.46, thickness:10, ior:1.37,
    attenuationColor:new THREE.Color(0x5a1444), attenuationDistance:8,
    bumpMap:grain, bumpScale:0.05 });

  const addPair = (geoA, geoB, tag)=> pairs.push({
    geo: geoA, tag,
    a: Float32Array.from(geoA.attributes.position.array),
    b: Float32Array.from(geoB.attributes.position.array)
  });

  /* ---- glans ---- */
  const gd = DIMS.glans;
  const glansGeo = new THREE.SphereGeometry(1, 96, 72);
  (function relief(geo){
    /* The glans is SMOOTH in the reference - glossy, barely textured.
       It only needs enough irregularity to stop reading as machined.
       The old relief was a product of three sines, which tiles: the
       same lozenge repeats round the whole surface.
       The sphere's own parameters are a tube's: polar angle along,
       azimuth around, with the ring radius going as sin. So the same
       machinery works here - no separate noise needed.
       Amplitudes are in UNIT-SPHERE units and the glans is ~4 mm, so
       0.030 is about 0.12 mm of relief, 0.22 a lobe near 1 mm. It is
       kept that small on purpose: the bore clearance is only 0.5 mm. */
    const prof = t => Math.max(1e-3, Math.sin(Math.PI * t));
    const lob  = mulberry(prof, Math.PI, 0.030, 0.22, 41);
    const vas  = vessels(prof, Math.PI, 0.016, 0.34, 43);
    const p = geo.attributes.position, v = new THREE.Vector3();
    /* Neutral, for the same reason as the bulbs. The glans carries no
       visible vessels in the reference - it is the one smooth, evenly
       coloured part of the whole complex. */
    const col = new Float32Array(p.count*3).fill(1);
    for (let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      const n = v.clone().normalize();
      const t = Math.acos(Math.min(1, Math.max(-1, n.y))) / Math.PI;
      const a = Math.atan2(n.z, n.x);
      v.addScaledVector(n, lob(t, a) + vas(t, a).d);
      p.setXYZ(i,v.x,v.y,v.z);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.computeVertexNormals();
  })(glansGeo);
  /* The glans hangs off a pivot at its base, so it can be aimed along
     the bore axis independently of the shaft's angle. */
  const glansPivot = new THREE.Group();
  glansPivot.position.set(...gd.pivot);
  gErectile.add(glansPivot);

  /* A tilt stage BETWEEN the pivot and the glans. The pivot's own
     rotation is reserved by the viewer (fit.html zeroes it to keep the
     complex square to the bore), so the glans needs its own stage to
     turn about the pivot - rotating the mesh alone would spin it in
     place and leave its centre behind. */
  const glansTilt = new THREE.Group();
  glansPivot.add(glansTilt);

  const glans = new THREE.Mesh(glansGeo, matErectile);
  glans.scale.set(...gd.semi);
  glans.position.set(gd.centre[0], gd.centre[1], gd.centre[2] + 8.0);
  const pivotA = new THREE.Vector3(...gd.pivot);
  const pivotB = new THREE.Vector3(...gd.pivotErect);
  glansTilt.add(glans); tissue.push(glans); parts.glansShaft.push(glans);
  scales.push({ obj: glans, a: glans.scale.clone(),
                b: glans.scale.clone().multiply(V(...gd.swell)) });

  /* ---- body, bending at the genu ---- */
  {
    const d = DIMS.body;
    /* Same treatment as the crura, finer: the body is shorter and
       thinner, so the lobes and the vein cells scale down with it,
       otherwise a single lobe spans the whole shaft. */
    const mk = st => {
      const pts  = st ? d.pathErect : d.path;
      const profOf = s => t => lerp(d.r[s][0], d.r[s][1], t);
      const lenOf  = pts => { let L = 0; for (let i = 1; i < pts.length; i++)
        L += Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1],
                        pts[i][2]-pts[i-1][2]); return L; };
      const prof = profOf(st), len = lenOf(pts);
      const lob  = mulberry(prof, len, st ? 0.55 : 0.42, 3.2, 23);
      const vas  = vessels(prof, len, st ? 0.34 : 0.26, 4.8, 37,
                             { radiusAt:profOf(0), length:lenOf(d.path) });
      const grv  = groove(st ? 1.7 : 1.2, 0.46, BODY_GROOVE_PHASE);
      return tubeGeo(pts, prof, 130, 56,
        (t, a) => lob(t, a) + vas(t, a).d + grv(t, a),
        (t, a, out) => cordTint(vas(t, a), out));
    };
    const g0 = mk(0);
    const mesh = new THREE.Mesh(g0, matErectile);
    gErectile.add(mesh); tissue.push(mesh); parts.glansShaft.push(mesh);
    addPair(g0, mk(1), 'body');
  }

  /* ---- crura, mirrored ---- */
  [1,-1].forEach(sd=>{
    const d = DIMS.crus;
    const path = d.path.map(([x,y,z])=>[sd*x, y, z]);
    /* Broad soft lobulation UNDER a vein network, which is what the
       reference shows: the crus is not a smooth tube, but its lumps are
       large and gentle - nothing like the bulbs' grapes - and the
       vessels lie over the top of them. */
    const len = (() => { let L = 0; for (let i = 1; i < d.path.length; i++)
      L += Math.hypot(d.path[i][0]-d.path[i-1][0], d.path[i][1]-d.path[i-1][1],
                      d.path[i][2]-d.path[i-1][2]); return L; })();
    const mk = st => {
      const prof = t => lerp(d.r[st][0], d.r[st][1], t);
      /* Lobes must be SMALLER than the crus is thick (r runs 7.5 down to
         3.4 mm). At 6.5 mm they wrapped most of the way round it, so
         each one flattened a whole facet and the limb went faceted. */
      /* Cell and lobe size are the SAME in both states; only the height
         changes. They used to shrink with the flaccid radius, which
         moved every cord: the two states then carried different webs,
         and since only positions are morphed, the colour - baked once -
         would have sat off its own relief at anything but rest. It is
         truer anyway. Engorgement fills the vessels that are there; it
         does not lay down new ones. */
      const lob  = mulberry(prof, len, st ? 0.70 : 0.55, 4.2, 17);
      const vas  = vessels(prof, len, st ? 0.46 : 0.34, 6.4, 29,
                             { radiusAt:t => lerp(d.r[0][0], d.r[0][1], t), length:len });
      return tubeGeo(path, prof, 190, 64,
        (t, a) => lob(t, a) + vas(t, a).d,
        (t, a, out) => cordTint(vas(t, a), out));
    };
    const g0 = mk(0);
    const mesh = new THREE.Mesh(g0, matErectile);
    gErectile.add(mesh); tissue.push(mesh); parts.crura.push(mesh);
    addPair(g0, mk(1));
  });

  /* ---- vestibular bulbs, smooth and elongated ---- */
  [1,-1].forEach(sd=>{
    const d = DIMS.bulb;
    const path = d.path.map(([x,y,z])=>[sd*x, y, z]);
    /* Lobe size is set from the reference: the lobes there read about a
       fifth of the bulb's width, so ~5 mm across on a 26 mm bulb. The
       mesh is denser than the crura because a round lobe needs the
       vertices to carry it - at 52 around they came out faceted. */
    const len = (() => { let L = 0; for (let i = 1; i < d.path.length; i++)
      L += Math.hypot(d.path[i][0]-d.path[i-1][0], d.path[i][1]-d.path[i-1][1],
                      d.path[i][2]-d.path[i-1][2]); return L; })();
    const mk = st => { const prof = teardrop(d.rmax[st], d.prof[st]);
      /* Neutral white. The bulbs carry no vessels, but the material is
         shared, and a mesh with vertex colours switched on and no colour
         attribute renders black. */
      return tubeGeo(path, prof, 170, 76,
                     mulberry(prof, len, st ? 3.4 : 2.8, st ? 3.2 : 2.7, 11),
                     (t, a, out) => { out[0] = out[1] = out[2] = 1; return out; }); };
    const g0 = mk(0);
    const mesh = new THREE.Mesh(g0, matBulb);
    gBulbs.add(mesh); tissue.push(mesh); parts.bulbs.push(mesh);
    addPair(g0, mk(1));
  });

  /* ---- engorgement ---- */
  const colA = { e: matErectile.color.clone(), b: matBulb.color.clone() };
  const colB = { e: new THREE.Color(0xc05f78), b: new THREE.Color(0x7c4a82) };

  let lastT = 0;
  let standDeg = 0;          // declared here: applySwell reads it
  let restDeg  = 0;          // the same adjustment, for the resting shape
  function applySwell(t){
    lastT = t;
    const e = t*t*(3-2*t);
    glansPivot.position.copy(pivotA).lerp(pivotB, e);   // stands proud
    /* The shaft and the pivot are already swung about the genu by
       setStand/setRestStand. The glans has to make the SAME turn about
       the pivot, or it is carried along without being aimed and the
       join tears open - which is what the old `glans.rotation.x` did:
       it spun the ellipsoid about its own centre and left that centre
       sitting off the end of the shaft. Same angle, same sense as
       rotBuf, applied at the pivot. */
    glans.rotation.x = 0;
    glansTilt.rotation.x =
      -((restDeg || 0)*(1-e) + (standDeg || 0)*e) * Math.PI / 180;
    scales.forEach(s=> s.obj.scale.copy(s.a).lerp(s.b, e));
    pairs.forEach(s=>{
      const arr = s.geo.attributes.position.array;
      for (let i=0;i<arr.length;i++) arr[i] = s.a[i] + (s.b[i]-s.a[i])*e;
      s.geo.attributes.position.needsUpdate = true;
      s.geo.computeVertexNormals();
    });
    matErectile.color.copy(colA.e).lerp(colB.e, e);
    matBulb.color.copy(colA.b).lerp(colB.b, e);
    /* Engorged tissue passes LESS light, not more: it is full of blood.
       So transmission falls and the attenuation distance shortens as it
       fills, which deepens the colour of what does get through. The
       obvious guess - brighter and more translucent when engorged - is
       backwards, and looked it. */
    matErectile.transmission = lerp(0.40, 0.25, e);
    matErectile.attenuationDistance = lerp(11, 6.0, e);
    matBulb.transmission = lerp(0.46, 0.30, e);
    matBulb.attenuationDistance = lerp(8, 4.5, e);
  }
  applySwell(0);

  /* ---- extra stand, live ----
     Rotates ONLY the erect state of the body and the glans about the genu,
     which is anchored at the symphysis. The flaccid shape is untouched, so
     the resting curve stays exactly as it was and the change appears as the
     tissue engorges. Positive degrees stand it further up. */
  const GENU = { y: 18, z: -26 };
  const bodyPair = pairs.find(q => q.tag === 'body');
  const bodyA0   = bodyPair ? Float32Array.from(bodyPair.a) : null;
  const bodyB0   = bodyPair ? Float32Array.from(bodyPair.b) : null;
  const pivotA0  = pivotA.clone();
  const pivotB0  = pivotB.clone();

  /* Rotate a stored state about the genu. Always from the ORIGINAL buffer,
     never from the current one, so repeated adjustment cannot accumulate
     error or wind the shape up. */
  function rotBuf(src, dst, deg){
    const th = -deg * Math.PI / 180;           // negative lifts the free end
    const c = Math.cos(th), sn = Math.sin(th);
    for (let i=0;i<src.length;i+=3){
      const dy = src[i+1] - GENU.y, dz = src[i+2] - GENU.z;
      dst[i]   = src[i];
      dst[i+1] = GENU.y + dy*c - dz*sn;
      dst[i+2] = GENU.z + dy*sn + dz*c;
    }
  }
  function rotPivot(src, dst, deg){
    const th = -deg * Math.PI / 180;
    const c = Math.cos(th), sn = Math.sin(th);
    const dy = src.y - GENU.y, dz = src.z - GENU.z;
    dst.set(src.x, GENU.y + dy*c - dz*sn, GENU.z + dy*sn + dz*c);
  }

  /* Erect state only: the resting curve is untouched. */
  function setStand(deg){
    standDeg = deg || 0;
    if (bodyPair && bodyB0) rotBuf(bodyB0, bodyPair.b, standDeg);
    rotPivot(pivotB0, pivotB, standDeg);
    applySwell(lastT);                          // re-blend at the current level
  }

  /* Resting state only: the erect shape is untouched. Positive degrees
     lift the glans and shaft before any engorgement. */
  function setRestStand(deg){
    restDeg = deg || 0;
    if (bodyPair && bodyA0) rotBuf(bodyA0, bodyPair.a, restDeg);
    rotPivot(pivotA0, pivotA, restDeg);
    applySwell(lastT);
  }

  /* measurements, for display and sanity-checking against real ones */
  function metrics(){
    const d = DIMS;
    const len = pts => { let L=0; for (let i=1;i<pts.length;i++)
      L += Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1], pts[i][2]-pts[i-1][2]); return L; };
    return {
      glansWidth:  [d.glans.semi[0]*2, d.glans.semi[0]*2*d.glans.swell[0]],
      bodyLength:  len(d.body.path),
      crusLength:  len(d.crus.path),
      crusSpan:    d.crus.path.at(-1)[0] * 2,
      bulbLength:  len(d.bulb.path),
      bulbWidth:   [d.bulb.rmax[0]*2, d.bulb.rmax[1]*2]
    };
  }

  return { group, groups:{ erectile:gErectile, bulbs:gBulbs }, parts, glansPivot, setStand, setRestStand,
           tissue, applySwell, metrics, materials:{ erectile:matErectile, bulb:matBulb } };
}
