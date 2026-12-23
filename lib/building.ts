"use client";

import * as THREE from "three";

/* =====================================================================
   KIND — La maquette 3D du siège (d'après l'image de référence).

   Tour carrée à mur-rideau bleu : piédroits d'angle azur, meneaux
   navy, RDC à double hauteur, porte vitrée avec auvent au centre-droit
   de la façade avant, marches qui y mènent. Toit blanc avec verrière
   centrale, anneau d'atrium orange, machines CVC. Socle blanc à
   terrasse, parapets, arbres.

   Les personnes traversent réellement la porte : elles montent les
   marches, franchissent la porte vitrée et s'estompent dans le hall
   (et ressortent de la même façon).

   Deux modes :
   • fermé  (cutaway = null) — le bâtiment entier, vu de l'extérieur ;
   • écorché (cutaway = f)  — l'étage f est ouvert : son verre devient
     limpide, son plafond disparaît, on voit les meubles et les
     collaborateurs au travail ; les étages au-dessus deviennent fantômes.

   update(seconds, dayT) pilote le cycle jour → nuit.
   ===================================================================== */

export type MaquetteOptions = {
  /** Étage exposé en vue écorchée : 0 (hall) à 4 (direction). */
  cutaway?: number | null;
};

export type Maquette = {
  group: THREE.Group;
  /** Couleur du ciel, mise à jour par update(). */
  sky: THREE.Color;
  update: (seconds: number, dayT: number) => void;
  setCutaway: (floor: number | null) => void;
  /** Fondu de la coque (1 = plein, ~0.55 = bâtiment en fond).
      Les intérieurs chauds ne fondent pas : effet lanterne. */
  setGhost: (v: number) => void;
  dispose: () => void;
};

/* ---------- Dimensions ---------- */
const TOWER = 3.6; // côté de la tour
const PLINTH = 5.7;
const PLINTH_H = 0.5;
const TOWER_Y0 = PLINTH_H;
const FLOOR_HS = [1.14, 0.78, 0.78, 0.78, 0.78]; // RDC à double hauteur
const FLOORS = FLOOR_HS.length;
const floorY = (f: number) =>
  TOWER_Y0 + FLOOR_HS.slice(0, f).reduce((a, b) => a + b, 0);
const floorTop = (f: number) => floorY(f) + FLOOR_HS[f];
const ROOF_Y = floorTop(FLOORS - 1);
const DOOR_X = 0.55; // la porte, légèrement à droite de l'axe (référence)

/* ---------- Palette ---------- */
const COLORS = {
  white: 0xf2f4f7,
  whiteDeep: 0xdfe3ea,
  glass: 0x6ea8f5,
  mullion: 0x1c2a45,
  azure: 0x2b7be0, // piédroits d'angle (référence)
  glowWarm: 0xffb35c,
  ground: 0xe9ebf0,
};

/* ---------- Clés du cycle jour → nuit ----------
   dayT = 0 (matin, ~7h) → 1 (nuit, ~21h)                        */
type DayKey = {
  t: number;
  sky: number;
  sun: number;
  sunI: number;
  elev: number; // degrés au-dessus de l'horizon
  az: number;   // degrés (est = 90, ouest = 270)
  glow: number; // intensité émissive des intérieurs
  hemi: number; // lumière d'ambiance hémisphérique
  ground: number;
};

const DAY_KEYS: DayKey[] = [
  { t: 0.0,  sky: 0xbcd3ec, sun: 0xffd9a6, sunI: 1.55, elev: 16, az: 305, glow: 0.3,  hemi: 0.55, ground: 0xe9ebf0 },
  { t: 0.3,  sky: 0xa9c9ef, sun: 0xffffff, sunI: 2.05, elev: 36, az: 274, glow: 0.12, hemi: 0.78, ground: 0xe9ebf0 },
  { t: 0.58, sky: 0xf0c49b, sun: 0xff9a48, sunI: 1.35, elev: 14, az: 244, glow: 0.55, hemi: 0.48, ground: 0xeadfd2 },
  { t: 0.78, sky: 0x5b4a74, sun: 0xff7333, sunI: 0.75, elev: 5,  az: 232, glow: 1.05, hemi: 0.34, ground: 0xb9a8c4 },
  { t: 1.0,  sky: 0x0c1226, sun: 0x5b7fc0, sunI: 0.42, elev: 34, az: 272, glow: 1.75, hemi: 0.2,  ground: 0x1c2237 },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const DEG = Math.PI / 180;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/* ---------- Petites personnes ---------- */
const PERSON_COLORS = [0x22335c, 0x5a3d8f, 0xb5471f, 0x2f6b4f, 0x7a1f33, 0x3d5a80, 0x8a6d1f, 0x33424f];
const BODY_GEO = new THREE.CapsuleGeometry(0.064, 0.22, 3, 8);
const HEAD_GEO = new THREE.SphereGeometry(0.07, 10, 8);

type Walker = {
  group: THREE.Group;
  path: THREE.Vector2[];
  speed: number;
  t: number;
  index: number;
};

type Worker = {
  group: THREE.Group;
  phase: number;
  x: number;
  z: number;
};

/* ---------- Étage : tout ce qui s'estompe ensemble ---------- */
type FloorParts = {
  glassMeshes: THREE.Mesh[];
  glassMat: THREE.MeshStandardMaterial;
  slab: THREE.Mesh;
  slabMat: THREE.MeshStandardMaterial;
  glowMat: THREE.MeshStandardMaterial;
  furnishing: THREE.Group | null;
  ghostTarget: number; // 1 = normal, < 1 = estompé
};

/* ===================================================================== */

export function createMaquette(opts: MaquetteOptions = {}): Maquette {
  const group = new THREE.Group();
  const disposables: Array<{ dispose(): void }> = [];
  const track = <T extends { dispose(): void }>(x: T): T => {
    disposables.push(x);
    return x;
  };

  /* ---------- Matériaux partagés ---------- */
  const matWhite = track(new THREE.MeshStandardMaterial({ color: COLORS.white, roughness: 0.62, metalness: 0.02, transparent: true }));
  const matWhiteDeep = track(new THREE.MeshStandardMaterial({ color: COLORS.whiteDeep, roughness: 0.55, metalness: 0.05, transparent: true }));
  const matMullion = track(new THREE.MeshStandardMaterial({ color: COLORS.mullion, roughness: 0.45, metalness: 0.35, transparent: true }));
  const matAzure = track(new THREE.MeshStandardMaterial({ color: COLORS.azure, roughness: 0.38, metalness: 0.25, transparent: true }));
  const matGround = track(new THREE.MeshStandardMaterial({ color: COLORS.ground, roughness: 0.4, metalness: 0.06, transparent: true }));
  const matTreeTrunk = track(new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.9, transparent: true }));
  const matLeaf = track(new THREE.MeshStandardMaterial({ color: 0x4d8f5d, roughness: 0.85, transparent: true }));
  const matFurnWhite = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, transparent: true }));
  const matFurnDark = track(new THREE.MeshStandardMaterial({ color: 0x2b3242, roughness: 0.6, transparent: true }));
  const matHVAC = track(new THREE.MeshStandardMaterial({ color: 0xc4cad4, roughness: 0.5, metalness: 0.3, transparent: true }));

  /* Coque : matériaux qui fondent quand le bâtiment passe au fond
     (les intérieurs chauds, eux, restent à pleine puissance). */
  const shellMats = [matWhite, matWhiteDeep, matGround, matTreeTrunk, matLeaf, matFurnWhite, matFurnDark, matHVAC];

  /* ---------- Sol : disque de maquette ---------- */
  const ground = new THREE.Mesh(track(new THREE.CircleGeometry(8.2, 72)), matGround);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  /* ---------- Socle : plateforme + terrasse + parapet ---------- */
  const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(PLINTH, PLINTH_H, PLINTH)), matWhite);
  plinth.position.y = PLINTH_H / 2;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const parapetGeo = track(new THREE.BoxGeometry(0.09, 0.16, PLINTH));
  const dzFront = PLINTH / 2 - 0.045;
  for (const [rx, cx, cz] of [
    [0, -PLINTH / 2 + 0.045, 0],
    [0, PLINTH / 2 - 0.045, 0],
    [1, 0, -dzFront],
  ] as const) {
    const seg = new THREE.Mesh(parapetGeo, matWhite);
    if (rx === 1) {
      seg.rotation.y = Math.PI / 2;
      seg.position.set(0, PLINTH_H + 0.08, cz);
    } else {
      seg.position.set(cx, PLINTH_H + 0.08, cz);
    }
    group.add(seg);
  }
  // Face avant (+z) : deux segments de part et d'autre de l'entrée
  const half = (PLINTH - 2.1) / 2;
  for (const cx of [-half - 1.05, half + 1.05]) {
    const seg = new THREE.Mesh(parapetGeo, matWhite);
    seg.position.set(cx, PLINTH_H + 0.08, dzFront);
    group.add(seg);
  }

  /* ---------- Marches d'entrée — mènent à la porte (face +z) ---------- */
  const stepGeo = track(new THREE.BoxGeometry(2.0, 0.11, 0.3));
  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(stepGeo, matWhiteDeep);
    step.position.set(DOOR_X, PLINTH_H - 0.11 * i - 0.055, PLINTH / 2 + 0.15 + i * 0.3);
    step.castShadow = true;
    group.add(step);
  }

  /* ---------- LA PORTE : encadrement + vantaux vitrés + auvent ---------- */
  const doorGroup = new THREE.Group();
  // Encadrement sombre encastré dans la façade
  const doorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.14, 1.02, 0.1)), matMullion);
  doorFrame.position.set(0, 0.51, TOWER / 2 - 0.04);
  doorGroup.add(doorFrame);
  // Deux vantaux : verre chaud qui luit depuis le hall
  const matDoorGlass = track(
    new THREE.MeshStandardMaterial({
      color: 0xffd9a3,
      emissive: new THREE.Color(COLORS.glowWarm),
      emissiveIntensity: 0.55,
      roughness: 0.25,
      transparent: true,
      opacity: 0.85,
    })
  );
  const doorLeafGeo = track(new THREE.BoxGeometry(0.48, 0.9, 0.035));
  for (const dx of [-0.27, 0.27]) {
    const leaf = new THREE.Mesh(doorLeafGeo, matDoorGlass);
    leaf.position.set(dx, 0.47, TOWER / 2 + 0.015);
    doorGroup.add(leaf);
  }
  // Poignées
  const handleGeo = track(new THREE.BoxGeometry(0.03, 0.16, 0.03));
  for (const [dx, hz] of [[-0.06, TOWER / 2 + 0.06], [0.06, TOWER / 2 + 0.06]] as const) {
    const h = new THREE.Mesh(handleGeo, matMullion);
    h.position.set(dx, 0.45, hz);
    doorGroup.add(h);
  }
  // Auvent blanc au-dessus de la porte
  const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(1.34, 0.07, 0.5)), matWhite);
  canopy.position.set(0, 1.06, TOWER / 2 + 0.2);
  canopy.castShadow = true;
  doorGroup.add(canopy);
  const canopyBar = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 0.05, 0.05)), matWhiteDeep);
  canopyBar.position.set(0, 0.85, TOWER / 2 + 0.36);
  doorGroup.add(canopyBar);
  doorGroup.position.x = DOOR_X;
  group.add(doorGroup);

  /* ---------- Meneaux : instanciés, hauteur réelle par étage ---------- */
  const mullionTransforms: THREE.Matrix4[] = [];
  const sideDefs: Array<{ flat: boolean; pos: number }> = [
    { flat: true, pos: TOWER / 2 },   // +z
    { flat: true, pos: -TOWER / 2 },  // -z
    { flat: false, pos: TOWER / 2 },  // +x
    { flat: false, pos: -TOWER / 2 }, // -x
  ];
  for (let f = 0; f < FLOORS; f++) {
    const h = FLOOR_HS[f];
    const y0 = floorY(f);
    for (const side of sideDefs) {
      // 4 meneaux verticaux
      for (let i = 1; i <= 4; i++) {
        const along = -TOWER / 2 + (TOWER * i) / 5;
        const m = new THREE.Matrix4();
        if (side.flat) {
          m.compose(
            new THREE.Vector3(along, y0 + h / 2, side.pos),
            new THREE.Quaternion(),
            new THREE.Vector3(1, h - 0.1, 1)
          );
        } else {
          m.compose(
            new THREE.Vector3(side.pos, y0 + h / 2, along),
            new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)),
            new THREE.Vector3(1, h - 0.1, 1)
          );
        }
        mullionTransforms.push(m);
      }
      // 2 rails horizontaux (3 pour le RDC à double hauteur)
      const rails = f === 0 ? [0.1, h / 2, h - 0.1] : [0.1, h - 0.1];
      for (const ry of rails) {
        const m = new THREE.Matrix4();
        if (side.flat) {
          m.compose(
            new THREE.Vector3(0, y0 + ry, side.pos),
            new THREE.Quaternion(),
            new THREE.Vector3(TOWER, 1, 1)
          );
        } else {
          m.compose(
            new THREE.Vector3(side.pos, y0 + ry, 0),
            new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)),
            new THREE.Vector3(TOWER, 1, 1)
          );
        }
        mullionTransforms.push(m);
      }
    }
  }
  const mullionGeo = track(new THREE.BoxGeometry(0.045, 1, 0.05));
  const mullions = new THREE.InstancedMesh(mullionGeo, matMullion, mullionTransforms.length);
  mullionTransforms.forEach((m, i) => mullions.setMatrixAt(i, m));
  mullions.instanceMatrix.needsUpdate = true;
  mullions.castShadow = true;
  group.add(mullions);

  /* ---------- Piédroits d'angle azur : instanciés ---------- */
  const colGeo = track(new THREE.BoxGeometry(0.12, 1, 0.12));
  const cornerXY: number[] = [TOWER / 2 - 0.06, -TOWER / 2 + 0.06];
  let colCount = 0;
  for (let f = 0; f < FLOORS; f++) colCount += 4;
  const columns = new THREE.InstancedMesh(colGeo, matAzure, colCount);
  let ci = 0;
  for (let f = 0; f < FLOORS; f++) {
    const h = FLOOR_HS[f];
    for (const cx of cornerXY) {
      for (const cz of cornerXY) {
        columns.setMatrixAt(
          ci++,
          new THREE.Matrix4().compose(
            new THREE.Vector3(cx, floorY(f) + h / 2, cz),
            new THREE.Quaternion(),
            new THREE.Vector3(1, h, 1)
          )
        );
      }
    }
  }
  columns.instanceMatrix.needsUpdate = true;
  columns.castShadow = true;
  group.add(columns);

  /* ---------- Étages : verre + dalle + lueur intérieure ----------
     (chaque façade vitrée est à son étage — bug de positionnement
     de l'ancienne version corrigé) */
  const slabGeo = track(new THREE.BoxGeometry(TOWER + 0.1, 0.1, TOWER + 0.1));

  const floors: FloorParts[] = [];
  for (let f = 0; f < FLOORS; f++) {
    const h = FLOOR_HS[f];
    const yMid = floorY(f) + h / 2;
    const baseGlassOpacity = f === 0 ? 0.4 : 0.58;
    const glassMat = track(
      new THREE.MeshStandardMaterial({
        color: COLORS.glass,
        metalness: 0.85,
        roughness: 0.12,
        transparent: true,
        opacity: baseGlassOpacity,
        envMapIntensity: 1.15,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const glassMeshes: THREE.Mesh[] = [];
    const glassGeoZ = track(new THREE.BoxGeometry(TOWER - 0.06, h - 0.14, 0.035));
    const glassGeoX = track(new THREE.BoxGeometry(0.035, h - 0.14, TOWER - 0.06));
    for (const [geo, x, z] of [
      [glassGeoZ, 0, TOWER / 2 - 0.03],
      [glassGeoZ, 0, -TOWER / 2 + 0.03],
      [glassGeoX, TOWER / 2 - 0.03, 0],
      [glassGeoX, -TOWER / 2 + 0.03, 0],
    ] as const) {
      const wall = new THREE.Mesh(geo, glassMat);
      wall.position.set(x, yMid, z);
      wall.renderOrder = 2;
      glassMeshes.push(wall);
      group.add(wall);
    }

    // Dalle : matériau dédié par étage pour pouvoir l'estomper
    const slabMat = track(
      new THREE.MeshStandardMaterial({
        color: COLORS.white,
        roughness: 0.62,
        metalness: 0.02,
        transparent: true,
        opacity: 1,
      })
    );
    const slab = new THREE.Mesh(slabGeo, slabMat);
    slab.position.set(0, floorY(f) + 0.03, 0);
    slab.castShadow = true;
    slab.receiveShadow = true;
    group.add(slab);

    const glowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffd9a3,
        emissive: new THREE.Color(0xff8c1a),
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.9,
        roughness: 0.8,
        depthWrite: false,
      })
    );
    const glowGeo = track(new THREE.BoxGeometry(TOWER - 0.34, h - 0.28, TOWER - 0.34));
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.set(0, yMid, 0);
    glow.renderOrder = 1;
    group.add(glow);

    floors.push({ glassMeshes, glassMat, slab, slabMat, glowMat, furnishing: null, ghostTarget: 1 });
  }

  /* ---------- Toit : parapet, verrière, atrium, machines ---------- */
  const roof = new THREE.Group();
  roof.position.y = ROOF_Y;
  const matRoofWhite = track(new THREE.MeshStandardMaterial({ color: COLORS.white, roughness: 0.62, transparent: true }));
  const matSkyGlass = track(
    new THREE.MeshStandardMaterial({
      color: 0x9cc4ff, metalness: 0.7, roughness: 0.15, transparent: true, opacity: 0.7,
    })
  );
  const matAtrium = track(
    new THREE.MeshStandardMaterial({
      color: 0xffb020, emissive: 0xff9a2e, emissiveIntensity: 1.2, roughness: 0.6, transparent: true,
    })
  );
  const matRoofHVAC = track(new THREE.MeshStandardMaterial({ color: 0xc4cad4, roughness: 0.5, metalness: 0.3, transparent: true }));

  const roofSlab = new THREE.Mesh(slabGeo, matRoofWhite);
  roofSlab.castShadow = true;
  roof.add(roofSlab);

  // Parapet de toit : quatre rebords blancs
  const roofParapetGeo = track(new THREE.BoxGeometry(TOWER + 0.1, 0.12, 0.07));
  for (const [rx, rz, rot] of [
    [0, TOWER / 2, 0],
    [0, -TOWER / 2, 0],
    [TOWER / 2, 0, 1],
    [-TOWER / 2, 0, 1],
  ] as const) {
    const p = new THREE.Mesh(roofParapetGeo, matRoofWhite);
    if (rot) {
      p.rotation.y = Math.PI / 2;
      p.position.set(rx, 0.06, rz);
    } else {
      p.position.set(rx, 0.06, rz);
    }
    roof.add(p);
  }

  // Verrière centrale : anneau d'atrium orange + lanterneaux bleus
  const skyGlass = new THREE.Mesh(track(new THREE.BoxGeometry(1.7, 0.14, 1.7)), matSkyGlass);
  skyGlass.position.y = 0.12;
  roof.add(skyGlass);
  const atrium = new THREE.Mesh(track(new THREE.BoxGeometry(1.35, FLOOR_HS[1] - 0.18, 1.35)), matAtrium);
  atrium.position.y = -(FLOOR_HS[1] - 0.18) / 2 + 0.08;
  roof.add(atrium);

  const hvacGeo = track(new THREE.BoxGeometry(0.5, 0.24, 0.38));
  for (const [hx, hz] of [[-1.2, -1.25], [-0.55, -1.25]] as const) {
    const hvac = new THREE.Mesh(hvacGeo, matRoofHVAC);
    hvac.position.set(hx, 0.18, hz);
    roof.add(hvac);
  }
  group.add(roof);

  /* ---------- Arbres ---------- */
  const trunkGeo = track(new THREE.CylinderGeometry(0.035, 0.05, 0.3, 6));
  const leafGeo = track(new THREE.SphereGeometry(0.19, 10, 8));
  const leaf2Geo = track(new THREE.SphereGeometry(0.13, 8, 6));
  const tree = (x: number, z: number, s = 1) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(trunkGeo, matTreeTrunk);
    trunk.position.y = 0.15;
    g.add(trunk);
    const l1 = new THREE.Mesh(leafGeo, matLeaf);
    l1.position.y = 0.38;
    l1.castShadow = true;
    g.add(l1);
    const l2 = new THREE.Mesh(leaf2Geo, matLeaf);
    l2.position.set(0.07, 0.52, 0.03);
    g.add(l2);
    g.position.set(x, 0, z);
    g.scale.setScalar(s);
    group.add(g);
  };
  tree(-3.4, 1.6, 1.1);
  tree(3.3, 0.4, 0.9);
  tree(3.5, 3.1, 0.75);
  tree(-3.1, -2.9, 0.85);
  tree(-1.4, 3.9, 0.7);
  tree(1.8, -3.7, 0.95);
  // Arbres en pot sur la terrasse
  const potGeo = track(new THREE.CylinderGeometry(0.11, 0.09, 0.14, 8));
  for (const [px, pz] of [
    [-PLINTH / 2 + 0.42, -PLINTH / 2 + 0.42],
    [PLINTH / 2 - 0.42, -PLINTH / 2 + 0.42],
  ] as const) {
    const pot = new THREE.Mesh(potGeo, matWhiteDeep);
    pot.position.set(px, PLINTH_H + 0.07, pz);
    group.add(pot);
    const p1 = new THREE.Mesh(leaf2Geo, matLeaf);
    p1.position.set(px, PLINTH_H + 0.28, pz);
    group.add(p1);
  }

  /* ---------- Meubles par étage ---------- */
  const deskGeo = track(new THREE.BoxGeometry(0.3, 0.035, 0.2));
  const deskLegGeo = track(new THREE.BoxGeometry(0.28, 0.11, 0.02));
  const screenGeo = track(new THREE.BoxGeometry(0.22, 0.14, 0.012));
  const chairGeo = track(new THREE.BoxGeometry(0.11, 0.11, 0.11));
  const bigTableGeo = track(new THREE.BoxGeometry(0.9, 0.045, 0.45));
  const sofaGeo = track(new THREE.BoxGeometry(0.5, 0.13, 0.24));
  const plantPotGeo = track(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 8));
  const softboxGeo = track(new THREE.BoxGeometry(0.5, 0.55, 0.05));

  const mkDesk = (x: number, z: number, ry = 0, withScreen = true) => {
    const g = new THREE.Group();
    const top = new THREE.Mesh(deskGeo, matFurnWhite);
    top.position.y = 0.36;
    g.add(top);
    const leg = new THREE.Mesh(deskLegGeo, matFurnWhite);
    leg.position.y = 0.19;
    g.add(leg);
    if (withScreen) {
      const s1 = new THREE.Mesh(screenGeo, matFurnDark);
      s1.position.set(-0.06, 0.46, -0.04);
      g.add(s1);
      const s2 = new THREE.Mesh(screenGeo, matFurnDark);
      s2.position.set(0.08, 0.44, -0.03);
      s2.rotation.y = -0.3;
      g.add(s2);
    }
    const ch = new THREE.Mesh(chairGeo, matFurnDark);
    ch.position.set(0, 0.2, 0.19);
    g.add(ch);
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    return g;
  };

  const mkPlant = (x: number, z: number) => {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(plantPotGeo, matFurnWhite);
    pot.position.y = 0.05;
    g.add(pot);
    const leaf = new THREE.Mesh(leaf2Geo, matLeaf);
    leaf.position.y = 0.2;
    g.add(leaf);
    g.position.set(x, 0, z);
    return g;
  };

  const furnish = (floor: number): THREE.Group => {
    const g = new THREE.Group();
    g.position.y = floorY(floor) + 0.08;
    if (floor === 0) {
      // Hall d'accueil : la porte débouche ici
      const counter = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.3, 0.32)), matFurnWhite);
      counter.position.set(-0.35, 0.15, 0.25);
      g.add(counter);
      for (const sz of [0.9, 0.35]) {
        const sofa = new THREE.Mesh(sofaGeo, matFurnDark);
        sofa.position.set(0.85, 0.07, sz);
        sofa.rotation.y = -Math.PI / 2;
        g.add(sofa);
      }
      const lowTable = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.05, 0.3)), matFurnWhite);
      lowTable.position.set(0.55, 0.05, 0.62);
      g.add(lowTable);
      g.add(mkPlant(-1.25, -1.1));
      g.add(mkPlant(1.35, -1.2));
      g.add(mkPlant(1.45, 1.15));
    } else if (floor === 1) {
      // Création : rangées de postes de travail
      const spots: Array<[number, number, number]> = [
        [-1.15, 0.55, 0], [-0.35, 0.55, 0], [0.45, 0.55, 0], [1.25, 0.55, 0],
        [-1.15, -0.55, Math.PI], [-0.35, -0.55, Math.PI], [0.45, -0.55, Math.PI], [1.25, -0.55, Math.PI],
        [-1.3, 1.15, Math.PI / 2], [1.3, 1.15, -Math.PI / 2],
      ];
      spots.forEach(([x, z, ry]) => g.add(mkDesk(x, z, ry)));
      g.add(mkPlant(-1.45, -1.15));
      g.add(mkPlant(1.5, -1.1));
    } else if (floor === 2) {
      // Contenu : studio photo + table de montage
      const table = new THREE.Mesh(bigTableGeo, matFurnWhite);
      table.position.set(-0.5, 0.36, -0.4);
      g.add(table);
      for (const cz of [-0.62, -0.18]) {
        const ch = new THREE.Mesh(chairGeo, matFurnDark);
        ch.position.set(-0.5, 0.2, cz);
        g.add(ch);
      }
      g.add(mkDesk(1.05, 0.75, -0.5));
      g.add(mkDesk(1.05, -0.75, 0.5));
      const softbox = new THREE.Mesh(
        softboxGeo,
        track(
          new THREE.MeshStandardMaterial({
            color: 0xffffff, emissive: 0xfff0d8, emissiveIntensity: 1.4,
          })
        )
      );
      softbox.position.set(-1.35, 0.6, 0.75);
      softbox.rotation.y = Math.PI / 3;
      g.add(softbox);
      g.add(mkPlant(1.5, 1.2));
    } else if (floor === 3) {
      // Community : postes + coin détente
      g.add(mkDesk(-1.05, 0.6, 0.25));
      g.add(mkDesk(-0.25, 0.6, 0.25));
      g.add(mkDesk(0.55, 0.6, 0.25));
      g.add(mkDesk(1.35, 0.6, 0.25));
      const sofa = new THREE.Mesh(sofaGeo, matFurnDark);
      sofa.position.set(-0.4, 0.07, -0.95);
      g.add(sofa);
      const lowTable = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.05, 0.32)), matFurnWhite);
      lowTable.position.set(-0.4, 0.05, -0.55);
      g.add(lowTable);
      g.add(mkPlant(1.45, -1.05));
      g.add(mkPlant(-1.5, 1.2));
    } else {
      // Direction : grande salle de réunion
      const table = new THREE.Mesh(bigTableGeo, matFurnWhite);
      table.position.set(0, 0.37, 0);
      table.scale.set(1.25, 1, 1.5);
      g.add(table);
      for (const [tx, tz] of [
        [-0.45, 0.42], [0, 0.42], [0.45, 0.42],
        [-0.45, -0.42], [0, -0.42], [0.45, -0.42],
      ] as const) {
        const ch = new THREE.Mesh(chairGeo, matFurnDark);
        ch.position.set(tx, 0.2, tz);
        g.add(ch);
      }
      g.add(mkPlant(-1.4, -1.1));
      g.add(mkPlant(1.4, -1.1));
      g.add(mkPlant(-1.4, 1.15));
    }
    return g;
  };

  /* ---------- Personnes ---------- */
  const mkPerson = (colorIdx: number) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      BODY_GEO,
      track(new THREE.MeshStandardMaterial({ color: PERSON_COLORS[colorIdx % PERSON_COLORS.length], roughness: 0.7, transparent: true }))
    );
    body.position.y = 0.17;
    g.add(body);
    const head = new THREE.Mesh(
      HEAD_GEO,
      track(new THREE.MeshStandardMaterial({ color: 0xe8c9a8, roughness: 0.6, transparent: true }))
    );
    head.position.y = 0.35;
    g.add(head);
    return g;
  };

  /* Passants : ils traversent VRAIMENT la porte.
     Chemin entrant : rue → marches → terrasse → porte → hall (fondu).
     Chemin sortant : hall → porte → terrasse → marches → rue (fondu). */
  const doorPoint = new THREE.Vector2(DOOR_X, TOWER / 2 - 0.02);
  const hallPoint = new THREE.Vector2(DOOR_X, 0.7);
  const streetPoints: Array<[number, number]> = [
    [-2.7, 4.4], [2.5, 4.6], [-1.2, 5.0], [1.6, 4.8],
    [-3.5, 4.2], [3.4, 4.3], [0.3, 5.2], [-2.1, 4.5],
  ];
  const walkers: Walker[] = [];
  streetPoints.forEach(([sx, sz], i) => {
    const stepMid = new THREE.Vector2(lerp(sx, DOOR_X, 0.45), PLINTH / 2 + 0.95);
    const terrace = new THREE.Vector2(DOOR_X, PLINTH / 2 - 0.2);
    const path =
      i % 2 === 0
        ? [new THREE.Vector2(sx, sz), stepMid, terrace, doorPoint.clone(), hallPoint.clone()]
        : [hallPoint.clone(), doorPoint.clone(), terrace, stepMid, new THREE.Vector2(sx, sz)];
    const g = mkPerson(i);
    g.visible = false;
    group.add(g);
    const startT =
      i === 0 ? 0.25 + Math.random() * 0.3 :
      i === 3 ? 0.55 + Math.random() * 0.25 :
      -Math.random() * 1.2 - i * 0.2;
    walkers.push({ group: g, path, speed: 0.55 + (i % 3) * 0.14, t: startT, index: i });
  });
  group.userData.walkers = walkers;

  /* Hauteur du sol sous les pieds : rue → marches → terrasse/hall. */
  const walkerY = (z: number) => {
    if (z >= 3.85) return 0.02;
    if (z <= 3.0) return PLINTH_H + 0.02;
    return lerp(0.02, PLINTH_H + 0.02, (3.85 - z) / 0.85);
  };

  /* Fondu d'apparition/disparition : à la naissance du chemin, et
     une fois passée la porte (dans le hall), pour les deux sens. */
  const pathFade = (t: number, z: number) => {
    const head = t < 0.06 ? t / 0.06 : 1;
    // dans le hall : z < ~1.4 → fondu ; au-delà de la porte à l'extérieur : plein
    const inside = clamp01((1.45 - z) / 0.55);
    return Math.min(head, 1 - inside * 0.98);
  };

  /* Collaborateurs au travail (étage exposé) */
  const workerAnchors: Record<number, Array<[number, number]>> = {
    0: [[-0.35, 0.6], [0.85, 0.7]],
    1: [
      [-1.15, 0.78], [-0.35, 0.78], [0.45, 0.78], [1.25, 0.78],
      [-1.15, -0.32], [-0.35, -0.32], [0.45, -0.32],
    ],
    2: [[-0.5, -0.14], [1.05, 0.97], [1.05, -0.53]],
    3: [[-1.05, 0.82], [-0.25, 0.82], [0.55, 0.82], [-0.25, -0.72]],
    4: [[-0.45, 0.15], [0.45, 0.15], [0, -0.68], [-0.45, -0.68]],
  };
  const workers: Worker[] = [];
  const ensureWorkers = (floor: number) => {
    if (workers.length) return;
    const anchors = workerAnchors[floor] ?? workerAnchors[1];
    anchors.forEach(([x, z], i) => {
      const g = mkPerson(i + 3);
      g.visible = false;
      g.scale.multiplyScalar(1.55);
      group.add(g);
      workers.push({ group: g, phase: i * 1.7, x, z });
    });
  };

  /* ---------- Soleil, lune, étoiles ---------- */
  const sun = new THREE.DirectionalLight(0xffffff, 1.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -7;
  sun.shadow.camera.right = 7;
  sun.shadow.camera.top = 9;
  sun.shadow.camera.bottom = -4;
  sun.shadow.camera.far = 45;
  sun.shadow.bias = -0.0015;
  group.add(sun);
  group.add(sun.target);

  const hemi = new THREE.HemisphereLight(0xdfeaff, 0xb9bec9, 0.6);
  group.add(hemi);

  const sunDisc = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.55, 20, 16)),
    track(new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.95, fog: false }))
  );
  group.add(sunDisc);

  const starPos: number[] = [];
  for (let i = 0; i < 220; i++) {
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(Math.random() * 0.85);
    const r = 30;
    starPos.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) + 2, r * Math.sin(ph) * Math.sin(th));
  }
  const starGeo = track(new THREE.BufferGeometry());
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
  const starMat = track(
    new THREE.PointsMaterial({ color: 0xdfe8ff, size: 0.09, transparent: true, opacity: 0, sizeAttenuation: true })
  );
  const stars = new THREE.Points(starGeo, starMat);
  group.add(stars);

  /* ---------- Mode écorché + fondu de coque ---------- */
  let cutaway: number | null = opts.cutaway ?? null;
  let cutawayMix = cutaway == null ? 0 : 1;
  let cutawayTarget = cutawayMix;
  let ghostTarget = 1;
  let ghostMix = 1;
  const baseGlassOpacity = (f: number) => (f === 0 ? 0.4 : 0.58);

  const applyCutaway = () => {
    floors.forEach((f, i) => {
      if (cutaway == null) {
        f.ghostTarget = 1;
      } else if (i < cutaway) {
        f.ghostTarget = 0.34;
      } else if (i === cutaway) {
        f.ghostTarget = 1;
      } else {
        f.ghostTarget = 0.1;
      }
      if (f.furnishing == null && (i === 0 || (cutaway != null && i === cutaway))) {
        f.furnishing = furnish(i);
        group.add(f.furnishing);
      }
    });
    if (cutaway != null) ensureWorkers(cutaway);
  };
  applyCutaway();

  /* ---------- Interpolation des clés du jour ---------- */
  const tmpA = new THREE.Color();
  const tmpB = new THREE.Color();
  const sky = new THREE.Color(0xbcd3ec);

  const sampleDay = (dayT: number) => {
    const t = Math.min(0.9999, Math.max(0, dayT));
    let k0 = DAY_KEYS[0];
    let k1 = DAY_KEYS[1];
    for (let i = 0; i < DAY_KEYS.length - 1; i++) {
      if (t >= DAY_KEYS[i].t && t <= DAY_KEYS[i + 1].t) {
        k0 = DAY_KEYS[i];
        k1 = DAY_KEYS[i + 1];
        break;
      }
    }
    const span = k1.t - k0.t;
    const u = span > 0 ? smooth((t - k0.t) / span) : 0;
    return {
      sky: tmpA.setHex(k0.sky).lerp(tmpB.setHex(k1.sky), u).clone(),
      sun: tmpA.setHex(k0.sun).lerp(tmpB.setHex(k1.sun), u).clone(),
      ground: tmpA.setHex(k0.ground).lerp(tmpB.setHex(k1.ground), u).clone(),
      sunI: lerp(k0.sunI, k1.sunI, u),
      elev: lerp(k0.elev, k1.elev, u) * DEG,
      az: lerp(k0.az, k1.az, u) * DEG,
      glow: lerp(k0.glow, k1.glow, u),
      hemi: lerp(k0.hemi, k1.hemi, u),
      night: t > 0.78 ? (t - 0.78) / 0.22 : 0,
    };
  };

  /* ---------- Boucle de mise à jour ---------- */
  const v2a = new THREE.Vector2();
  const v2b = new THREE.Vector2();

  const update = (seconds: number, dayT: number) => {
    const day = sampleDay(dayT);

    // Environnement IBL : fort le jour, presque éteint la nuit —
    // sinon les façades restent claires et masquent les fenêtres allumées.
    const sc = group.parent as THREE.Scene | null;
    if (sc && "environmentIntensity" in sc) {
      sc.environmentIntensity = lerp(1, 0.12, day.night);
    }

    // Ciel, sol, soleil
    sky.copy(day.sky);
    matGround.color.copy(day.ground);
    const R = 11;
    sun.position.set(
      Math.cos(day.az) * R * Math.cos(day.elev),
      Math.sin(day.elev) * R,
      Math.sin(day.az) * R * Math.cos(day.elev)
    );
    sun.color.copy(day.sun);
    sun.intensity = day.sunI;
    sunDisc.position.copy(sun.position).multiplyScalar(0.82);
    const discMat = sunDisc.material as THREE.MeshBasicMaterial;
    discMat.color.copy(day.sun);
    discMat.opacity = day.elev < 0.03 ? Math.max(0, 0.4 + day.elev * 12) : 0.95;
    sunDisc.scale.setScalar(lerp(1, 0.55, day.night));
    hemi.intensity = day.hemi;
    starMat.opacity = day.night * 0.9;

    // Intérieurs : la section mise en avant brille davantage ; la
    // nuit, les fenêtres s'allument franchement (lumière de bureau).
    // Le verre bleu s'assombrit pour laisser passer la lueur chaude.
    tmpA.setHex(COLORS.glass);
    tmpB.setHex(0x16233f);
    const glassNight = tmpA.lerp(tmpB, day.night).clone();
    floors.forEach((f, i) => {
      const boost = cutaway != null && i === cutaway ? 1.5 : 1;
      // Intensité calibrée : assez lumineux pour percer le verre, pas
      // assez pour que le tone mapping la blanchisse.
      f.glowMat.emissiveIntensity = (0.25 + day.glow * 0.55) * boost;
      f.glassMat.envMapIntensity = lerp(1.15, 0.25, day.night);
      f.glassMat.color.copy(glassNight);
    });
    matAtrium.emissiveIntensity = 0.7 + day.glow * 1.1;
    // La porte luit davantage quand la nuit tombe (référence : hall chaud)
    matDoorGlass.emissiveIntensity = 0.4 + day.glow * 1.3;

    /* Transitions écorché ←→ fermé, et fondu de coque */
    cutawayMix += (cutawayTarget - cutawayMix) * 0.06;
    ghostMix += (ghostTarget - ghostMix) * 0.06;
    /* La coque entière s'estompe quand le bâtiment passe au fond : */
    for (const m of shellMats) {
      m.opacity += (ghostMix - m.opacity) * 0.08;
    }
    /* Meneaux et piédroits : en mode écorché ils s'effacent aussi,
       sinon la tour reste une cage qui masque l'étage ouvert. */
    const cageTarget = (cutaway == null ? 1 : 0.12) * ghostMix;
    matMullion.opacity += (cageTarget - matMullion.opacity) * 0.08;
    mullions.visible = matMullion.opacity > 0.04;
    const pierTarget = (cutaway == null ? 1 : 0.3) * ghostMix;
    matAzure.opacity += (pierTarget - matAzure.opacity) * 0.08;
    columns.visible = matAzure.opacity > 0.04;
    floors.forEach((f, i) => {
      const exposed = cutaway != null && i === cutaway;

      // Verre : limpide si exposé, fantôme au-dessus, normal sinon.
      // La nuit il se fait plus discret : la lueur chaude passe mieux.
      const glassTarget =
        (exposed
          ? 0.05
          : f.ghostTarget < 1
            ? f.ghostTarget * 0.55
            : baseGlassOpacity(i)) *
        lerp(1, 0.6, day.night) *
        ghostMix;
      f.glassMat.opacity += (glassTarget - f.glassMat.opacity) * 0.08;
      const showGlass = f.glassMat.opacity > 0.03;
      f.glassMeshes.forEach((m) => (m.visible = showGlass));

      const glowTarget = exposed ? 0.06 : f.ghostTarget < 1 ? f.ghostTarget * 0.5 : 0.9;
      f.glowMat.opacity += (glowTarget - f.glowMat.opacity) * 0.08;

      const slabAbove = cutaway != null && i === cutaway + 1;
      const slabTarget = (slabAbove ? 0.03 : f.ghostTarget < 1 ? Math.max(0.12, f.ghostTarget) : 1) * ghostMix;
      f.slabMat.opacity += (slabTarget - f.slabMat.opacity) * 0.08;
      f.slab.visible = f.slabMat.opacity > 0.03;
      f.slab.castShadow = f.slab.visible;

      if (f.furnishing) {
        f.furnishing.visible = (i === 0 || exposed) && cutawayMix > 0.25;
      }
    });

    // Toit : s'efface entièrement en mode écorché (la verrière s'éteint)
    const roofTarget = (cutaway == null ? 1 : 0) * ghostMix;
    for (const m of [matRoofWhite, matSkyGlass, matAtrium, matRoofHVAC]) {
      const target = m === matSkyGlass ? roofTarget * 0.7 : roofTarget;
      m.opacity += (target - m.opacity) * 0.08;
    }
    roof.visible = matRoofWhite.opacity > 0.03;

    /* Passants : entrées et sorties continues par la porte */
    walkers.forEach((w, i) => {
      w.t += 0.0032 * w.speed;
      if (w.t > 1.25) w.t = -Math.random() * 0.7;
      const t = Math.min(1, Math.max(0, w.t));
      const seg = Math.min(w.path.length - 2, Math.floor(t * (w.path.length - 1)));
      const lt = t * (w.path.length - 1) - seg;
      v2a.copy(w.path[seg]).lerp(v2b.copy(w.path[seg + 1]), lt);
      const fade = pathFade(t, v2a.y);
      w.group.visible = fade > 0.02;
      w.group.position.set(v2a.x, walkerY(v2a.y) + Math.abs(Math.sin((w.t + i) * 9)) * 0.035, v2a.y);
      w.group.scale.setScalar(Math.max(0.001, fade));
      const dir = v2b.copy(w.path[seg + 1]).sub(v2a);
      if (dir.lengthSq() > 0.0001) w.group.rotation.y = Math.atan2(dir.x, dir.y);
    });

    /* Collaborateurs : au travail dans la section exposée */
    const fy = floorY(cutaway ?? 1) + 0.12;
    workers.forEach((w) => {
      w.group.visible = cutaway != null && cutawayMix > 0.3;
      if (!w.group.visible) return;
      w.group.position.set(w.x, fy + Math.abs(Math.sin(seconds * 3 + w.phase)) * 0.012, w.z);
      w.group.rotation.y = Math.sin(seconds * 0.6 + w.phase) * 0.35;
    });
  };

  const setCutaway = (floor: number | null) => {
    cutaway = floor;
    cutawayTarget = floor == null ? 0 : 1;
    applyCutaway();
  };

  const setGhost = (v: number) => {
    ghostTarget = Math.min(1, Math.max(0.1, v));
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return { group, sky, update, setCutaway, setGhost, dispose };
}
