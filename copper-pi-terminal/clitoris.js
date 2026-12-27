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
  glans:  { centre:[0,0,-4.0], semi:[4.0,3.5,4.5], swell:[1.38,1.36,1.33] },

  body:   { path:[[0,0,-7.5],[0,5.5,-10.5],[0,11.5,-15.5],[0,16,-21],[0,18,-26]],
            r:[[4.0,5.5],[6.5,8.5]] },          // [tip r, genu r] per state

  /* The crura follow the cup's two leg channels, which were measured from
     Shell.stl: centreline x ~ +-33, running ~90 mm in y. They flare out
     from the genu, then run down the channel rather than cutting across
     it diagonally, which left the legs empty. ~90 mm is the long end of
     the usual 50-90 mm range, so this is the cup telling us what it was
     designed around. */
  crus:   { path:[[0,18,-26],[17,11,-29],[27,-2,-31],[32,-21,-31],[33,-43,-28],[32,-60,-22]],
            r:[[7.0,2.5],[11.0,4.0]] },

  /* The bulbs flank the VESTIBULE, which lies well behind and below the
     glans - not just under it. Sitting them 15 mm back put them against
     the shell at every insertion depth; the vestibule is more like
     26-40 mm back, which is also what keeps them off the shell.
     They are also set wider (centres 16-26 mm off the midline) so they
     pass EITHER SIDE of the shell's central drain slot, measured at
     +-10 mm wide (+-15 mm at its widest), rather than straddling it. */
  bulb:   { path:[[16,4,-26],[21,-5,-31],[25,-15,-35],[26,-26,-37],[24,-37,-37]],
            prof:[[0.42,1.0,0.62],[0.42,1.0,0.66]],   // shape along length
            rmax:[7.0,12.0] }
};

/* Surface detail.
   Driven by the SURFACE parameters (t along the length, a around it),
   never by world position — so a lobe stays on the same patch of tissue
   as it swells, instead of crawling across it. */

/* Irregular value noise on the surface, periodic around the circumference
   so there is no visible seam. A pure sine grid reads as braiding; real
   lobulation is uneven, so the lobes need to vary in size and spacing. */
function hash2(i, j, seed){
  let h = (i*374761393 + j*668265263 + seed*2246822519) | 0;
  h = (h ^ (h >> 13)) * 1274126177 | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}
const smooth = x => x*x*(3-2*x);

function valueNoise(t, a, nAround, nAlong, seed){
  const u = a / (Math.PI*2) * nAround;    // periodic axis
  const v = t * nAlong;
  const i0 = Math.floor(u), j0 = Math.floor(v);
  const fu = smooth(u - i0), fv = smooth(v - j0);
  const wrap = i => ((i % nAround) + nAround) % nAround;
  const a00 = hash2(wrap(i0),   j0,   seed), a10 = hash2(wrap(i0+1), j0,   seed);
  const a01 = hash2(wrap(i0),   j0+1, seed), a11 = hash2(wrap(i0+1), j0+1, seed);
  return (a00*(1-fu) + a10*fu)*(1-fv) + (a01*(1-fu) + a11*fu)*fv;
}

/* mulberry lobulation, as on the vestibular bulbs */
function lobes(amp, nAround = 9, nAlong = 15, seed = 7){
  return (t, a) => {
    const big  = valueNoise(t, a, nAround, nAlong, seed);
    const fine = valueNoise(t, a, nAround*2, nAlong*2, seed+31);
    let n = big*0.70 + fine*0.30;
    n = smooth(smooth(n));                 // push toward distinct lobes
    const fade = Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
    return amp * fade * (n - 0.5);
  };
}

/* fine vascular relief, as on the crura and body */
function veins(amp){
  return (t, a) => {
    const along = Math.sin(t*46 + Math.sin(a*3.0)*1.4);
    const wrap  = Math.sin(a*5.0 + t*7.0);
    const fade  = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.4;
    return amp * fade * (along*0.62 + wrap*0.38);
  };
}

/* tube with an arbitrary radius profile along its length */
function tubeGeo(points, radiusAt, seg=72, radial=22, detail=null){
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
  const matErectile = materials?.erectile ?? new THREE.MeshPhysicalMaterial({
    color:0xd98a9c, roughness:0.38, metalness:0,
    sheen:1.0, sheenColor:0xffb3c2, sheenRoughness:0.45,
    clearcoat:0.55, clearcoatRoughness:0.38,
    bumpMap:grain, bumpScale:0.035 });
  const matBulb = materials?.bulb ?? new THREE.MeshPhysicalMaterial({
    color:0x9c6a9e, roughness:0.3, metalness:0,
    sheen:1.0, sheenColor:0xd79ad2, sheenRoughness:0.35,
    clearcoat:0.72, clearcoatRoughness:0.26,
    bumpMap:grain, bumpScale:0.05 });

  const addPair = (geoA, geoB)=> pairs.push({
    geo: geoA,
    a: Float32Array.from(geoA.attributes.position.array),
    b: Float32Array.from(geoB.attributes.position.array)
  });

  /* ---- glans ---- */
  const gd = DIMS.glans;
  const glansGeo = new THREE.SphereGeometry(1, 96, 72);
  (function relief(geo){
    const p = geo.attributes.position, v = new THREE.Vector3();
    for (let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      const n = v.clone().normalize();
      const d = 0.022*Math.sin(n.y*9.0 + n.x*4.0) * Math.sin(n.z*7.0)
              + 0.012*Math.sin(n.x*15.0)*Math.sin(n.y*13.0);
      v.addScaledVector(n, d);
      p.setXYZ(i,v.x,v.y,v.z);
    }
    geo.computeVertexNormals();
  })(glansGeo);
  const glans = new THREE.Mesh(glansGeo, matErectile);
  glans.scale.set(...gd.semi);
  glans.position.set(...gd.centre);
  gErectile.add(glans); tissue.push(glans); parts.glansShaft.push(glans);
  scales.push({ obj: glans, a: glans.scale.clone(),
                b: glans.scale.clone().multiply(V(...gd.swell)) });

  /* ---- body, bending at the genu ---- */
  {
    const d = DIMS.body;
    const mk = st => tubeGeo(d.path, t => lerp(d.r[st][0], d.r[st][1], t),
                             72, 40, veins(st ? 0.30 : 0.22));
    const g0 = mk(0);
    const mesh = new THREE.Mesh(g0, matErectile);
    gErectile.add(mesh); tissue.push(mesh); parts.glansShaft.push(mesh);
    addPair(g0, mk(1));
  }

  /* ---- crura, mirrored ---- */
  [1,-1].forEach(sd=>{
    const d = DIMS.crus;
    const path = d.path.map(([x,y,z])=>[sd*x, y, z]);
    const mk = st => tubeGeo(path, t => lerp(d.r[st][0], d.r[st][1], t),
                             120, 44, veins(st ? 0.32 : 0.22));
    const g0 = mk(0);
    const mesh = new THREE.Mesh(g0, matErectile);
    gErectile.add(mesh); tissue.push(mesh); parts.crura.push(mesh);
    addPair(g0, mk(1));
  });

  /* ---- vestibular bulbs, smooth and elongated ---- */
  [1,-1].forEach(sd=>{
    const d = DIMS.bulb;
    const path = d.path.map(([x,y,z])=>[sd*x, y, z]);
    const mk = st => tubeGeo(path, teardrop(d.rmax[st], d.prof[st]),
                             140, 52, lobes(st ? 4.4 : 3.2));
    const g0 = mk(0);
    const mesh = new THREE.Mesh(g0, matBulb);
    gBulbs.add(mesh); tissue.push(mesh); parts.bulbs.push(mesh);
    addPair(g0, mk(1));
  });

  /* ---- engorgement ---- */
  const colA = { e: matErectile.color.clone(), b: matBulb.color.clone() };
  const colB = { e: new THREE.Color(0xc05f78), b: new THREE.Color(0x7c4a82) };

  function applySwell(t){
    const e = t*t*(3-2*t);
    scales.forEach(s=> s.obj.scale.copy(s.a).lerp(s.b, e));
    pairs.forEach(s=>{
      const arr = s.geo.attributes.position.array;
      for (let i=0;i<arr.length;i++) arr[i] = s.a[i] + (s.b[i]-s.a[i])*e;
      s.geo.attributes.position.needsUpdate = true;
      s.geo.computeVertexNormals();
    });
    matErectile.color.copy(colA.e).lerp(colB.e, e);
    matBulb.color.copy(colA.b).lerp(colB.b, e);
  }
  applySwell(0);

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

  return { group, groups:{ erectile:gErectile, bulbs:gBulbs }, parts,
           tissue, applySwell, metrics, materials:{ erectile:matErectile, bulb:matBulb } };
}
