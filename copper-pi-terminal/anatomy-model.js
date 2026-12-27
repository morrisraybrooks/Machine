/* anatomy-model.js — the clitoral complex as a parametric, swellable model.
   One source of truth, shared by anatomy.html (atlas) and fit.html (cup fit check).

   UNITS: model units. 1 unit = MM_PER_UNIT mm, set by a landmark measurement
   (see setScaleFromLandmark). Nothing here assumes millimetres on its own. */

import * as THREE from 'three';

const V = (x,y,z)=>new THREE.Vector3(x,y,z);

/* Landmarks in model units — used to convert to mm and to place the cup. */
export const LANDMARKS = {
  glans:      V(0,  1.20, 0.26),   // tip of the glans
  introitus:  V(0, -0.45, 0.12),   // vaginal opening
  urethra:    V(0,  0.00, 0.16),
  crusTipL:   V(-1.02, -0.66, -0.16),
  crusTipR:   V( 1.02, -0.66, -0.16),
  bulbL:      V(-0.56, 0.05, 0.06),
  bulbR:      V( 0.56, 0.05, 0.06)
};

/* Default: clitoral glans to vaginal introitus, a commonly measured distance.
   Median in the literature is roughly 25-35 mm; 30 is the default here.
   The model's own glans->introitus span is 1.65 units. */
export const DEFAULT_LANDMARK_MM = 30;
export const LANDMARK_SPAN_UNITS = LANDMARKS.glans.distanceTo(LANDMARKS.introitus);

export function mmPerUnit(landmarkMM = DEFAULT_LANDMARK_MM){
  return landmarkMM / LANDMARK_SPAN_UNITS;
}

export function buildAnatomy(){
  /* ---------------- materials ---------------- */
  const M = (c,o={}) => new THREE.MeshPhysicalMaterial(Object.assign({
    color:c, roughness:0.45, metalness:0, clearcoat:0.35, clearcoatRoughness:0.45
  }, o));

  const mat = {
    erectile: M(0xd98a9c, { sheen:0.8, sheenColor:0xffb8c4, roughness:0.4 }),
    corpora:  M(0xcf7f93, { sheen:0.9, sheenColor:0xffb0bf, roughness:0.38 }),
    bulb:     M(0x9c6a9e, { roughness:0.34, clearcoat:0.6 }),
    muscle:   M(0xc9736e, { roughness:0.62, clearcoat:0.15 }),
    bone:     M(0xe4d8bb, { roughness:0.72, clearcoat:0.1 }),
    artery:   M(0xb33b43, { roughness:0.42 }),
    vein:     M(0x5c4a94, { roughness:0.42 }),
    tract:    M(0xb05a60, { roughness:0.55 }),
    pale:     M(0xefe2d6, { roughness:0.6 }),
    skin: new THREE.MeshPhysicalMaterial({
      color:0xe8bda6, roughness:0.78, metalness:0, sheen:0.5,
      sheenColor:0xf4d2bd, transparent:true, opacity:0.5, side:THREE.DoubleSide })
  };

  /* ---------------- groups ---------------- */
  const root = new THREE.Group();
  const g = {
    erect:   new THREE.Group(), bulbs: new THREE.Group(), muscle: new THREE.Group(),
    vessels: new THREE.Group(), bone:  new THREE.Group(), tracts: new THREE.Group(),
    skin:    new THREE.Group()
  };
  Object.values(g).forEach(x=>root.add(x));

  /* ---------------- swell registry ---------------- */
  const SW = { t:0, shown:0 };
  const swellVerts = [], swellScale = [], swellColor = [];
  const tissue = [];   // meshes that count as tissue for clearance testing

  const registerScale = (obj, f)=> swellScale.push({
    obj, a: obj.scale.clone(), b: obj.scale.clone().multiply(V(...f)) });
  const registerVerts = (geoA, geoB)=>{
    swellVerts.push({ geo:geoA,
      a: Float32Array.from(geoA.attributes.position.array),
      b: Float32Array.from(geoB.attributes.position.array) });
    geoB.dispose();
  };
  const registerColor = (m, c)=> swellColor.push({ mat:m, a:m.color.clone(), b:new THREE.Color(c) });

  /* ---------------- geometry helpers ---------------- */
  function tubeGeo(points, r0, r1, seg=64, radial=18){
    const curve = new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    const geo = new THREE.TubeGeometry(curve, seg, 1, radial, false);
    const pos = geo.attributes.position, nrm = geo.attributes.normal;
    const v = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i=0;i<pos.count;i++){
      const t = Math.floor(i/(radial+1)) / seg;
      const r = r0 + (r1-r0)*t;
      v.fromBufferAttribute(pos,i); n.fromBufferAttribute(nrm,i);
      v.addScaledVector(n, r-1); pos.setXYZ(i,v.x,v.y,v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }
  const tube = (pts,r0,r1,m,seg=64,radial=18)=> new THREE.Mesh(tubeGeo(pts,r0,r1,seg,radial), m);

  function lumpySphere(r, lumps, amp, seg=64){
    const geo = new THREE.SphereGeometry(r, seg, Math.round(seg*0.7));
    const p = geo.attributes.position, v = new THREE.Vector3();
    for (let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      const n = v.clone().normalize();
      v.addScaledVector(n, amp*(Math.sin(n.x*lumps)*Math.sin(n.y*lumps*1.3)*Math.sin(n.z*lumps*0.9)));
      p.setXYZ(i,v.x,v.y,v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function cluster(side, m){
    const grp = new THREE.Group();
    const geo = new THREE.SphereGeometry(1, 20, 16);
    let s = side*7919 + 104729;
    const rnd = ()=> (s = (s*1103515245 + 12345) & 0x7fffffff, (s/0x7fffffff));
    for (let i=0;i<46;i++){
      const u = rnd()*Math.PI*2, w = Math.acos(2*rnd()-1), rr = Math.pow(rnd(),0.45);
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(Math.sin(w)*Math.cos(u)*rr*0.30, Math.cos(w)*rr*0.34, Math.sin(w)*Math.sin(u)*rr*0.22);
      mesh.scale.setScalar(0.055 + rnd()*0.055);
      grp.add(mesh);
    }
    return grp;
  }

  /* ---------------- pubic arch ---------------- */
  [1,-1].forEach(sd=>{
    g.bone.add(tube([[sd*0.06,1.42,-0.10],[sd*0.55,1.34,-0.14],[sd*1.02,1.00,-0.26],
                     [sd*1.34,0.46,-0.40],[sd*1.46,-0.10,-0.52]], 0.21, 0.15, mat.bone, 48));
    const wing = new THREE.Mesh(lumpySphere(1,2.2,0.12,40), mat.bone);
    wing.scale.set(0.46,0.34,0.14); wing.position.set(sd*1.28,1.26,-0.42); wing.rotation.z = sd*0.5;
    g.bone.add(wing);
  });

  /* ---------------- clitoris ---------------- */
  const glans = new THREE.Mesh(lumpySphere(1,4,0.05,48), mat.erectile);
  glans.scale.set(0.135,0.165,0.135); glans.position.copy(LANDMARKS.glans);
  g.erect.add(glans); registerScale(glans,[1.30,1.22,1.34]); tissue.push(glans);

  const shaft = tube([[0,1.19,0.24],[0,1.07,0.20],[0,0.94,0.08]], 0.115, 0.135, mat.erectile, 24);
  g.erect.add(shaft); tissue.push(shaft);

  [1,-1].forEach(sd=>{
    const path = [[sd*0.03,0.95,0.10],[sd*0.26,0.82,0.10],[sd*0.54,0.54,0.06],
                  [sd*0.80,0.14,0.00],[sd*0.96,-0.30,-0.08],[sd*1.02,-0.66,-0.16]];
    const crus = tube(path, 0.150, 0.042, mat.erectile, 56);
    registerVerts(crus.geometry, tubeGeo(path, 0.232, 0.070, 56));
    g.erect.add(crus); tissue.push(crus);
  });

  [1,-1].forEach(sd=>{
    const m = new THREE.Mesh(lumpySphere(1,5.5,0.09,72), mat.corpora);
    m.scale.set(0.235,0.33,0.215); m.position.set(sd*0.285,0.62,0.06); m.rotation.z = sd*0.16;
    g.erect.add(m); registerScale(m,[1.42,1.26,1.52]); tissue.push(m);
  });

  /* ---------------- vestibular bulbs ---------------- */
  [1,-1].forEach(sd=>{
    const c = cluster(sd, mat.bulb);
    c.position.set(sd*0.56,0.05,0.06); c.rotation.z = sd*0.22;
    g.bulbs.add(c); registerScale(c,[1.48,1.34,1.60]);
    c.children.forEach(ch=>tissue.push(ch));
    g.bulbs.add(tube([[sd*0.30,0.30,0.02],[sd*0.44,0.20,0.04],[sd*0.54,0.14,0.05]], 0.055,0.075, mat.bulb, 20));
  });

  /* ---------------- urethra & vagina ---------------- */
  g.tracts.add(tube([[0,0.34,0.10],[0,0.20,0.14],[0,0.06,0.16],[0,-0.02,0.16]], 0.050,0.068, mat.tract, 24));
  const vag = tube([[0,-0.02,0.15],[0,-0.28,0.12],[0,-0.62,0.06],[0,-0.92,-0.06]], 0.155,0.135, mat.tract, 72, 28);
  (function ridge(geo){
    const p = geo.attributes.position, n = geo.attributes.normal;
    const v = new THREE.Vector3(), q = new THREE.Vector3();
    for (let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i); q.fromBufferAttribute(n,i);
      v.addScaledVector(q, Math.sin(v.y*46)*0.012 + Math.sin(v.y*23+1.1)*0.008);
      p.setXYZ(i,v.x,v.y,v.z);
    }
    geo.computeVertexNormals();
  })(vag.geometry);
  g.tracts.add(vag);

  /* ---------------- levator ani ---------------- */
  [1,-1].forEach(sd=>{
    const sheet = tube([[sd*0.98,-0.02,-0.48],[sd*0.92,-0.38,-0.36],[sd*0.74,-0.72,-0.24],
                        [sd*0.42,-0.98,-0.16],[sd*0.10,-1.12,-0.12]], 0.235,0.135, mat.muscle, 56, 22);
    sheet.scale.set(1,1,0.46); g.muscle.add(sheet);
    for (let k=0;k<7;k++){
      const o = -0.14 + k*0.047;
      g.muscle.add(tube([[sd*(0.94+o*0.2),0.00+o,-0.42],[sd*(0.74+o*0.3),-0.46+o*0.6,-0.26],
                         [sd*(0.34+o*0.4),-0.94+o*0.3,-0.16]], 0.016,0.012, mat.muscle, 36, 8));
    }
  });
  const perineal = new THREE.Mesh(lumpySphere(1,3,0.05,32), mat.pale);
  perineal.scale.set(0.15,0.09,0.09); perineal.position.set(0,-1.05,0.02);
  g.muscle.add(perineal);

  /* ---------------- vessels ---------------- */
  const vessel = (pts,r,m)=> g.vessels.add(tube(pts,r,r*0.5,m,48,8));
  [1,-1].forEach(sd=>{
    vessel([[sd*0.10,1.30,-0.06],[sd*0.52,1.10,-0.12],[sd*0.86,0.70,-0.22],[sd*1.02,0.22,-0.34],[sd*1.06,-0.22,-0.44]],0.034,mat.artery);
    vessel([[sd*0.16,1.26,-0.12],[sd*0.62,0.98,-0.20],[sd*0.92,0.52,-0.30],[sd*1.10,0.00,-0.42]],0.030,mat.vein);
    vessel([[sd*0.40,0.84,-0.02],[sd*0.56,0.56,0.00],[sd*0.60,0.26,0.02]],0.020,mat.artery);
    vessel([[sd*0.72,0.30,-0.16],[sd*0.80,-0.10,-0.14],[sd*0.72,-0.50,-0.08]],0.022,mat.vein);
    vessel([[sd*0.24,1.16,0.10],[sd*0.34,0.92,0.14],[sd*0.30,0.70,0.18]],0.016,mat.artery);
  });

  /* ---------------- soft tissue ---------------- */
  [1,-1].forEach(sd=>{
    const t = new THREE.Mesh(lumpySphere(1,2,0.06,48), mat.skin);
    t.scale.set(0.95,1.5,0.75); t.position.set(sd*1.85,-0.35,-0.35); t.rotation.z = sd*0.22;
    g.skin.add(t);
  });
  const mons = new THREE.Mesh(lumpySphere(1,2.4,0.05,48), mat.skin);
  mons.scale.set(1.25,0.6,0.55); mons.position.set(0,1.75,-0.18);
  g.skin.add(mons);

  /* ---------------- swelling ---------------- */
  registerColor(mat.erectile, 0xc05f78);
  registerColor(mat.corpora,  0xb8536e);
  registerColor(mat.bulb,     0x7c4a82);

  function applySwell(t){
    const e = t*t*(3-2*t);
    swellScale.forEach(s=> s.obj.scale.copy(s.a).lerp(s.b, e));
    swellVerts.forEach(s=>{
      const arr = s.geo.attributes.position.array;
      for (let i=0;i<arr.length;i++) arr[i] = s.a[i] + (s.b[i]-s.a[i])*e;
      s.geo.attributes.position.needsUpdate = true;
      s.geo.computeVertexNormals();
    });
    swellColor.forEach(s=> s.mat.color.copy(s.a).lerp(s.b, e));
  }
  applySwell(0);

  /* Advance the eased transition. Returns true while still moving. */
  function tick(){
    if (Math.abs(SW.shown - SW.t) <= 0.0005) return false;
    SW.shown += (SW.t - SW.shown) * 0.12;
    applySwell(SW.shown);
    return true;
  }

  return { root, groups:g, materials:mat, SW, applySwell, tick, tissue, LANDMARKS };
}
