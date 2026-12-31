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
    /* The two pads MEET, in front at the anterior commissure and
       behind at the posterior one. They were ending 19.7 mm apart,
       two separate sausages flanking a gap. The end stations now run
       in to the midline; a little overlap there is right, because
       what they do at the commissures is press together. */
    path:[[2.4,28,-29],[17,12,-25],[26,-6,-23],[27,-25,-23],
          [25,-45,-25],[16,-65,-32],[2,-84,-37]],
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
    /* The flare has to happen OUTSIDE the mouth. With the old spacing
       the curve was already at radius 15.7 while still at z > -16, so
       the fold left through the rim material instead of through the
       opening. The two stations either side of the mouth now hold the
       radius under 9 until the path is clear of it. */
    /* Anterior tip lifted to the prepuce's radius so the two are
       continuous rather than 4.4 mm apart - the prepuce IS the upper
       leaf of these folds, not a separate cap. Lower stations carried
       out toward the majora's medial face, which they were standing
       5.4 mm clear of instead of attaching to. */
    /* ONE FOLD PER SIDE, PREPUCE INCLUDED.
     *
     * The prepuce used to be a third mesh, and closing its gap to the
     * minora to 0.1 mm meant overlapping two separate closed tubes.
     * That is what the crumpled, torn, holed surface over the glans
     * actually was: not a wrap failure, just two skins in the same
     * place. No amount of tuning the wrap was going to fix it.
     *
     * Anatomically there was never a third part to model. Each labium
     * minus sends a leaf over the glans, and the two leaves meet at
     * the midline - so the path now STARTS at the midline over the
     * glans, sweeps laterally and back along the bore wall, out
     * through the mouth and down to the perineum. The prepuce is its
     * first third. One surface, nothing to interpenetrate.
     */
    /* TWO PATHS, because the hood does not stay put. At rest it covers
       the glans, whose tip is near z 8. As the glans fills it pushes out
       through the hood, which is left round the shaft behind it - and
       there is nowhere else for it to go: the engorged glans comes to
       within 1.3 mm of the bore wall. Only the stations inside the cup
       differ. Both are written round the engorged axis; atAxis() moves
       them to where the bore is in each state. */
    path:[[0.0,28.3,3],[3.4,27.5,1.5],[6.3,24.9,-2],[7.4,21.5,-6.5],
          [7.4,19.3,-11],[7.4,17.8,-15],[8.4,14.0,-19],[12.3,2.0,-30.5],
          [12.4,-18.0,-33],[10.2,-36.0,-31.5],[5.6,-52.0,-31]],
    pathFull:[[0.0,28.3,-4],[3.4,27.5,-5],[6.3,24.9,-7],[7.4,21.5,-9.5],
          [7.4,19.3,-12],[7.4,17.8,-15],[8.4,14.0,-19],[12.3,2.0,-30.5],
          [12.4,-18.0,-33],[10.2,-36.0,-31.5],[5.6,-52.0,-31]],
    /* Thin where it is squeezed between the shaft and the wall, full
       thickness once it is clear of the mouth. [in the bore, outside] */
    width:[6.5,6.0,4.0], thick:[2.2,2.65,1.6], thickInBore:1.1,
    ruffle:0.44,                 // the BASE amplitude; it is modulated
    /* NO bodily swell. Swell here is a uniform scale about the complex
       ORIGIN, which lies 20.8 mm below the bore axis, so scaling by
       1.14 does not thicken the fold in place - it shoves it radially
       outward. A station designed at radius 7.0 rendered at 10.9, and
       z 20 rendered at 23. That displacement, not the section and not
       the frame, is what kept burying the margin in the wall, and it
       is why edit after edit barely moved the number.
       The cost is real: the minora no longer visibly engorge. */
    swell:1.0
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

/* Smooth value noise over (t, a), WRAPPED in a so there is no seam
   down the fold. Two octaves of this are the soft lumpiness of fat
   under skin: large and gentle, nothing like the tight lobulation of
   erectile tissue. */
function vnoise(seed, nT, nA){
  const h = (i, j) => hash2(i, ((j % nA) + nA) % nA, seed);
  return (t, a) => {
    const u = t*nT, w = a/(Math.PI*2)*nA;
    const i0 = Math.floor(u), j0 = Math.floor(w);
    const fu = u-i0, fw = w-j0;
    const su = fu*fu*(3-2*fu), sw = fw*fw*(3-2*fw);
    return lerp(lerp(h(i0,j0),   h(i0+1,j0),   su),
                lerp(h(i0,j0+1), h(i0+1,j0+1), su), sw) - 0.5;
  };
}

/* TRANSVERSE SKIN CREASES.
 *
 * The skin over the majora is not randomly rough: it is creased ACROSS
 * the fold, in narrow grooves between broad fields. So this is a
 * ridge function, not a sine - a sine gives corrugation, evenly
 * convex and concave, which reads as machining. Raising the valley to
 * a power narrows it and leaves the fields broad.
 *
 * The groove line wanders around the fold rather than running straight,
 * because real creases are not parallel rings.
 */
function rugae(amp, pitch, seed){
  /* The wander must vary AROUND the fold, not just along it. At a low
     angular frequency every cross-section got nearly the same shift,
     so the grooves stayed parallel rings and the pad came out looking
     like corrugated hose - worse than leaving it smooth. */
  const wander = vnoise(seed+5, 3, 14);
  const depth  = vnoise(seed+9, 7, 5);
  return (t, a) => {
    const x = t*pitch + wander(t, a)*2.4;
    const v = Math.abs(Math.cos(Math.PI * x));      // 0 at the groove
    /* Creases are not all the same depth either: some are set hard,
       most are faint. */
    const d = 0.30 + 0.70*clamp01(depth(t, a) + 0.5);
    return -amp * d * Math.pow(1 - v, 0.55) * Math.sin(Math.PI * clamp01(t));
  };
}

/* HAIR FOLLICLES, on the outward face only.
 *
 * The labia majora are hair-bearing laterally and smooth medially, so
 * a field of bumps sprayed over the whole surface would be wrong. In
 * a bore-framed tube sin(a) IS the outward component, so the mask
 * comes free from the frame rather than from another fudge constant.
 */
function follicles(amp, nT, nA, seed){
  return (t, a) => {
    const u = t*nT, w = a/(Math.PI*2)*nA;
    const i0 = Math.floor(u), j0 = Math.floor(w);
    let best = 0;
    for (let di=-1; di<=1; di++) for (let dj=-1; dj<=1; dj++){
      const i = i0+di, jr = j0+dj;
      const jw = ((jr % nA) + nA) % nA;
      if (hash2(i, jw, seed+2) > 0.52) continue;     // not every cell grows one
      const cu = i  + 0.5 + (hash2(i, jw, seed)   - 0.5)*0.85;
      const cw = jr + 0.5 + (hash2(i, jw, seed+1) - 0.5)*0.85;
      const d = Math.hypot(u-cu, w-cw), r = 0.42;
      if (d < r) best = Math.max(best, Math.cos(d/r * Math.PI/2));
    }
    const outward = Math.max(0, Math.sin(a));
    return amp * best * Math.pow(outward, 1.5) * Math.sin(Math.PI*clamp01(t));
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
    const w0 = (typeof width  === 'function') ? width(t)  : width;
    const th = (typeof thick  === 'function') ? thick(t)  : thick;
    const rf = (typeof ruffle === 'function') ? ruffle(t) : ruffle;
    const W = Math.max(th*1.2,
                       w0 * (1 + rf*(wob(6,1)*1.5 + wob(17,2)*0.5))
                          * (0.45 + 0.55*Math.sqrt(cap)));
    const c = Math.cos(b) * flip, sn = Math.sin(b);

    const half = x => {
      const u = clamp01((x/W + 1) / 2);
      return th * Math.pow(1 - u, 0.75) * Math.pow(1 - u*0.08, 0.5);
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

/* A TUBE FRAMED ON THE BORE, not on the curve.
 *
 * THREE.TubeGeometry frames its sections with Frenet frames, which
 * twist with the curve's torsion. For a round tube that is invisible.
 * For a flat fold it is fatal: the width ends up pointing in whatever
 * direction the torsion left it, so a sheet meant to lie against the
 * bore wall instead stands out radially and buries its margin in the
 * plastic. MINORA_PHASE was a single global fudge for that, and one
 * constant cannot correct a twist that varies along the path.
 *
 * Here the frame is built from the bore instead. At every station:
 *   R = the radial direction, away from the bore axis
 *   W = tangent x R, so W runs AROUND the bore
 * and the section is written directly in those terms - cos(a) along W,
 * sin(a) along R. Width is therefore tangential and thickness radial,
 * by construction rather than by a constant that happens to fit.
 */
function tubeFramed(points, seg, radial, sectionFn, axisPt, axisDir, wrapAt, limitAt){
  const curve = new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
  const pos = [], idx = [];
  const P = new THREE.Vector3(), Tn = new THREE.Vector3();
  const R = new THREE.Vector3(), W = new THREE.Vector3(), tmp = new THREE.Vector3();
  const dir = new THREE.Vector3(), U = new THREE.Vector3(), cr2 = new THREE.Vector3();
  for (let s = 0; s <= seg; s++){
    const t = s / seg;
    curve.getPointAt(t, P);
    curve.getTangentAt(t, Tn).normalize();
    tmp.copy(P).sub(axisPt);
    tmp.addScaledVector(axisDir, -tmp.dot(axisDir));   // drop the along-axis part
    if (tmp.lengthSq() < 1e-8) tmp.set(1, 0, 0);
    const r0 = tmp.length();
    U.copy(tmp).divideScalar(r0 || 1);                 // pure radial unit
    const along = P.clone().sub(axisPt).dot(axisDir);
    const wrap = wrapAt ? clamp01(wrapAt(P)) : 0;
    R.copy(tmp).normalize();
    R.addScaledVector(Tn, -R.dot(Tn));                 // and the along-tangent part
    if (R.lengthSq() < 1e-8) R.set(0, 0, 1);
    R.normalize();
    W.crossVectors(Tn, R).normalize();
    for (let j = 0; j <= radial; j++){
      const a = j / radial * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      /* W and R are orthonormal, so this is the unit direction the
         section point actually heads off in. A section that is given
         only an ANGLE cannot know which way is down or which way is
         the midline; given the direction, it can. */
      dir.set(W.x*ca + R.x*sa, W.y*ca + R.y*sa, W.z*ca + R.z*sa);
      const r = sectionFn(t, a, dir);
      const x = ca * r, y = sa * r;
      if (wrap > 1e-3 && r0 > 1e-3){
        /* WRAP THE SECTION AROUND THE BORE.
         *
         * Offsetting along W in a straight line makes a wide fold a
         * flat PLATE. Its centre can sit at radius 8 while its corners
         * reach 14 and bury themselves in the wall - which is exactly
         * what the prepuce was doing. Tissue held against a curved
         * wall follows the curve, so the width is swung around the
         * axis as an arc instead: x is read as arc length, not as a
         * straight offset, and every point on the section keeps the
         * radius the section gave it.
         *
         * Blended, because this is only true where the fold is inside
         * the bore. Out past the mouth there is no wall to follow.
         */
        /* THE WRAP HAS TO BE CAPPED.
         *
         * phi = x / r0, so a fold keeps wrapping further the CLOSER
         * its path runs to the axis. The prepuce's back end sits at
         * r0 4.8 mm with a half-width of 9, which is 1.88 rad - 107
         * degrees each way, 215 in total. It wrapped past itself and
         * tore: visibly crumpled, self-intersecting, holes in it.
         *
         * Past the cap the leftover width is laid off TANGENTIALLY
         * instead, so a fold too wide for its radius flattens out at
         * the edges rather than curling through its own back. */
        /* The offset, split along the bore's own directions. W is
           across U, so it is part around the bore and part ALONG it,
           and only the part around may be swung into an arc. Reading
           all of x as arc also lost its sign: the path runs back
           toward -z here, which points W the other way round, so the
           flat and wrapped shapes were mirror images and blending them
           pinched the fold to half its width at the mouth. */
        cr2.crossVectors(axisDir, U);
        const arc = x*W.dot(cr2)     + y*R.dot(cr2);
        const ax  = x*W.dot(axisDir) + y*R.dot(axisDir) + along;
        const rad = r0 + y*R.dot(U);
        let phi = arc / r0;
        let extra = 0;
        if (Math.abs(phi) > PHI_MAX){
          const sgn = phi < 0 ? -1 : 1;
          extra = (Math.abs(phi) - PHI_MAX) * r0 * sgn;
          phi = PHI_MAX * sgn;
        }
        const cf = Math.cos(phi), sf = Math.sin(phi);
        /* Rodrigues about axisDir, for u perpendicular to it. */
        const fx = (U.x*cf + cr2.x*sf) * rad + (-U.x*sf + cr2.x*cf) * extra;
        const fy = (U.y*cf + cr2.y*sf) * rad + (-U.y*sf + cr2.y*cf) * extra;
        const fz = (U.z*cf + cr2.z*sf) * rad + (-U.z*sf + cr2.z*cf) * extra;
        const flatX = P.x + W.x*x + R.x*y, flatY = P.y + W.y*x + R.y*y, flatZ = P.z + W.z*x + R.z*y;
        const wx = axisPt.x + axisDir.x*ax + fx;
        const wy = axisPt.y + axisDir.y*ax + fy;
        const wz = axisPt.z + axisDir.z*ax + fz;
        pos.push(lerp(flatX, wx, wrap), lerp(flatY, wy, wrap), lerp(flatZ, wz, wrap));
      } else {
        pos.push(P.x + W.x*x + R.x*y, P.y + W.y*x + R.y*y, P.z + W.z*x + R.z*y);
      }
    }
  }
  for (let s = 0; s < seg; s++) for (let j = 0; j < radial; j++){
    const a = s*(radial+1) + j, b = a + radial + 1;
    idx.push(a, b, a+1, b, b+1, a+1);
  }
  if (limitAt) for (let i = 0; i < pos.length; i += 3){
    P.set(pos[i], pos[i+1], pos[i+2]).sub(axisPt);
    const along = P.dot(axisDir);
    tmp.copy(P).addScaledVector(axisDir, -along);
    const r0 = tmp.length();
    if (r0 < 1e-6) continue;
    P.addScaledVector(tmp, press(r0, limitAt(along))/r0 - 1).add(axisPt);
    pos[i] = P.x; pos[i+1] = P.y; pos[i+2] = P.z;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/* The bore, measured in this frame with the cup in its seated pose. The
   complex is placed so the GLANS is on the bore axis, and the glans rises
   as it swells, so seen from here the bore sits lower at rest: the axis
   is at y 18.2 resting and 20.8 engorged, running along z. Drawing both
   states round 20.8 put the resting folds 2.6 mm up into the wall.
   These follow from the seated tilts and depth in fit.html; a different
   pose moves the bore, and the fit check will say so. */
const BORE_AXIS_Y   = { rest:18.2, full:20.8 };
const BORE_AXIS_DIR = new THREE.Vector3(0, 0, 1);
const boreAxis = y => new THREE.Vector3(0, y, 0);
/* There is only a wall to follow inside the cup. The mouth is at
   z = -16.2; this starts just outside it and is full by z = -12. */
const IN_BORE = P => (P.z + 17) / 5;

/* Move the part of a path inside the cup onto the bore axis at height y,
   easing off outside, where the folds are attached and do not move. */
const atAxis = (path, y) => path.map(([px,py,pz])=>{
  const f = clamp01((pz + 29) / 13), k = f*f*(3-2*f);
  return [px, py + (y - BORE_AXIS_Y.full)*k, pz];
});

/* How far from the axis tissue can go before it meets the plastic. The
   opening is 10.6 at the mouth and 9.0 from z = -12.8 up; this stays
   0.4 inside it. Outside the mouth the limit opens out fast, so it
   never reaches the folds lying on the body. */
function boreLimit(z){
  if (z < -16.6){ const d = -16.6 - z; return 10.2 + d*3 + d*d*d; }
  return lerp(10.2, 8.6, clamp01((z + 16.6)/2.8));
}
/* Tissue drawn against a wall goes flat on it. Eased, so the flattened
   face runs into the free one without a cut edge. */
const EASE = 0.35;
const press = (r, lim) => lim - r > 40*EASE ? r      // far from it; exp would overflow
  : lim - EASE*Math.log1p(Math.exp((lim - r)/EASE));

/* About 66 degrees each side. Beyond this a fold is wrapping so far
   that it meets itself. */
const PHI_MAX = 1.15;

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

/* The same, but with the fullest point moved off the midpoint. Sag is
   not a section asymmetry for a pad that runs vertically - measured,
   its cross-sections lie nearly flat, only 1 to 3 mm of up/down
   against 7 to 11 mm across, so there is no up or down inside one to
   bias. Sag shows along the LENGTH instead: the bulk settles low. */
const taperAt = ([a,b,c], pk) => t =>
  t < pk ? lerp(a,b,t/pk) : lerp(b,c,(t-pk)/(1-pk));

/* Which end of the wedge is the attached root: +1 or -1. */
export const MINORA_FLIP = 1;

/* No phase constants left. Every part is bore-framed now, so each one
   knows which way is outward without being told. */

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
  const morphs = [];
  const meshes = [];
  const add = (geo, mat, g, swell)=>{
    const m = new THREE.Mesh(geo, mat);
    g.add(m); meshes.push(m);
    scales.push({ obj:m, a:m.scale.clone(), b:m.scale.clone().multiplyScalar(swell) });
    return m;
  };

  /* SWELL BY MORPHING THE SECTION, NOT BY SCALING THE MESH.
   *
   * A uniform scale is about the complex ORIGIN, which sits 20.8 mm
   * below the bore axis, so scaling a fold up did not thicken it in
   * place - it threw it radially outward and into the bore wall. The
   * fix at the time was to set its swell to 1.0, which stopped the
   * displacement and also stopped the fold engorging at all.
   *
   * Building the same fold twice, slack and full, and interpolating
   * the vertices gives the swelling back without any of the movement:
   * every vertex travels along its own short path instead of being
   * pushed away from a centre that has nothing to do with it. */
  const addMorph = (geoA, geoB, mat, g)=>{
    const m = new THREE.Mesh(geoA, mat);
    g.add(m); meshes.push(m);
    morphs.push({ mesh:m,
                  a:Float32Array.from(geoA.attributes.position.array),
                  b:Float32Array.from(geoB.attributes.position.array) });
    geoB.dispose();
    return m;
  };

  /* ---- labia majora ---- */
  [1,-1].forEach(sd=>{
    const d = VDIMS.majora;
    const path = d.path.map(([x,y,z])=>[sd*x,y,z]);
    const W = taperAt(d.width, 0.62), T = taperAt(d.thick, 0.62);
    /* Bore-framed like the folds, so cos(a) lies across the body
       surface and sin(a) points outward. That is what lets the
       follicles know which face is the lateral one, and it retires
       MAJORA_PHASE as well. */
    /* A SWEPT ELLIPSE IS NOT A PAD.
     *
     * The detail was landing on a shape that was still a tube, so the
     * majora read as creased sausages. Two things make a pad out of a
     * tube, and neither is noise:
     *
     * SAG. They are fat under skin in a gravity field, so the bulk
     * settles low. Biasing the SECTION downward was tried first and
     * measured as doing nothing at all - down 1.7 against up 1.9, and
     * 1.1 against 1.2 - because these pads run vertically, so their
     * sections lie nearly flat and have no meaningful up or down to
     * bias. It is the length profile that has to carry it: the widest
     * station moves below the midpoint.
     *
     * CONTACT. They press against each other at the midline, and
     * pressed tissue goes FLAT. A round surface meeting another round
     * surface is the single clearest tell that nothing is touching.
     * The flattening is eased in rather than clipped, so it does not
     * leave a cut edge where it meets the free surface.
     */
    const sec = (t,a,dir)=>{
      const c = Math.cos(a), sn = Math.sin(a), w = W(t), th = T(t);
      let r = (w*th) / Math.sqrt((th*c)*(th*c) + (w*sn)*(w*sn));
      const med = -sd * dir.x;                   // +1 toward the midline
      r *= 1 - 0.26*Math.pow(Math.max(0, med), 1.7);
      return r;
    };
    /* THREE SCALES, NOT TWO.
     *
     * The relief ran +/-3.4 mm of very gentle lobing and then 0.26 mm
     * creases, with nothing in between. At any distance the creases
     * vanish and the lobing is too low-frequency to break the
     * outline, so the pad reads smoother than it is. The gap in the
     * middle is what was missing, and the creases themselves were
     * too shallow to survive being looked at from across the room.
     *
     * Deeper AND coarser for the main creases, since a narrow groove
     * holds its shadow at distance where a wide shallow one washes
     * out; a second finer set keeps the close-up from going bald.
     */
    const fat1 = vnoise(31+sd, 9, 5), fat2 = vnoise(57+sd, 19, 11);
    const fat3 = vnoise(83+sd, 14, 8);          // the missing middle
    const rug  = rugae(0.62, 19, 3+sd);         // a few, set deep
    const rug2 = rugae(0.16, 52, 23+sd);        // fine texture between
    const fol  = follicles(0.30, 34, 26, 71+sd);
    add(tubeFramed(path, 190, 96,
          /* The fat has to read in the SILHOUETTE, not just in the
             shading. At +/-1 mm on a pad 34 mm across it was invisible
             - the outline stayed a smooth tube. */
          (t,a,dir)=> sec(t,a,dir) + fat1(t,a)*3.4 + fat3(t,a)*2.1
                               + fat2(t,a)*1.3
                               + rug(t,a) + rug2(t,a) + fol(t,a),
          boreAxis(BORE_AXIS_Y.full), BORE_AXIS_DIR),
        matSkin, gMajora, d.swell);
  });

  /* ---- labia minora ---- */
  [1,-1].forEach(sd=>{
    const d = VDIMS.minora;
    /* MUCOSA IS MORE CREASED THAN SKIN, NOT LESS.
     *
     * From a photograph taken right after the cup comes off: the
     * minora carry dense fine wrinkling running ACROSS the fold,
     * packed far tighter than anything on the majora beside them.
     * This model had it backwards - the majora had three scales of
     * relief and the minora had one weak low-frequency crease field,
     * so they read as smooth straps.
     *
     * Dense and shallow, because these are surface wrinkles in a thin
     * wet sheet, not the deep structural creases of a fat pad. They
     * relax as the fold fills, so the engorged build gets less. */
    const rugaeFine   = rugae(0.30, 74, 41+sd);
    const rugaeCoarse = rugae(0.20, 31, 53+sd);
    const cr  = creases(0.16, 21, 11+sd);
    /* The frill waxes and wanes along the margin. Floored, not
       centred, so there are genuinely quiet stretches rather than an
       even wobble about the mean. */
    const rfWave = vnoise(97+sd, 5, 2);
    const rfAt = t => d.ruffle * (0.30 + 1.45*clamp01(rfWave(t, 0) + 0.5));
    /* Engorgement thickens a fold far more than it widens it. */
    const build = (src, axisY, kw, kt)=>{
      const path = atAxis(src, axisY).map(([x,y,z])=>[sd*x,y,z]);
      /* thin in the bore, easing to full by the time it is out of it */
      const curve = new THREE.CatmullRomCurve3(path.map(p=>V(...p)));
      const P = new THREE.Vector3();
      const inside = Array.from({ length:181 }, (_, i)=>
        clamp01((curve.getPointAt(i/180, P).z + 24) / 8));
      const thickAt = t => lerp(taper(d.thick)(t), d.thickInBore,
                                inside[Math.round(clamp01(t)*180)]);
      const sec = foldSection(t => taper(d.width)(t)*kw,
                              t => thickAt(t)*kt,
                              rfAt, 0, 9+sd, MINORA_FLIP);
      const relax = kt > 1 ? 0.55 : 1;          // stretched smooth when full
      return tubeFramed(path, 180, 64,
                        (t,a)=> sec(t,a) + cr(t,a)
                                + (rugaeFine(t,a) + rugaeCoarse(t,a)) * relax,
                        boreAxis(axisY), BORE_AXIS_DIR, IN_BORE, boreLimit);
    };
    addMorph(build(d.path, BORE_AXIS_Y.rest, 1, 1),
             build(d.pathFull, BORE_AXIS_Y.full, 1.10, 1.38), matMucosa, gMinora);
  });

  /* No prepuce block. It is the first third of each labium minus
     above, which is what it is in the body too. */

  const colA = { s: matSkin.color.clone(), m: matMucosa.color.clone() };
  const colB = { s: new THREE.Color(0xbd7466), m: new THREE.Color(0x92414f) };

  /* Engorged soft tissue darkens and fills, the same as the erectile
     tissue, and for the same reason: it is full of blood and passes
     less light. */
  function applySwell(t){
    const e = clamp01(t); const k = e*e*(3-2*e);
    scales.forEach(s=> s.obj.scale.copy(s.a).lerp(s.b, k));
    morphs.forEach(mo=>{
      const at = mo.mesh.geometry.attributes.position, arr = at.array;
      for (let i = 0; i < arr.length; i++) arr[i] = mo.a[i] + (mo.b[i]-mo.a[i])*k;
      at.needsUpdate = true;
      mo.mesh.geometry.computeVertexNormals();
    });
    matSkin.color.copy(colA.s).lerp(colB.s, k);
    matMucosa.color.copy(colA.m).lerp(colB.m, k);
    matMucosa.transmission = lerp(0.34, 0.22, k);
    matMucosa.attenuationDistance = lerp(7, 4.2, k);
  }
  applySwell(0);

  return { group, groups:{ majora:gMajora, minora:gMinora }, meshes, applySwell };
}
