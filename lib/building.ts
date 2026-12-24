"use client";

import * as THREE from "three";

/* =====================================================================
   KIND — La maquette 3D du siège (d'après l'image de référence).

   Tour carrée à mur-rideau bleu : piédroits d'angle blancs, meneaux
   verticaux azur, bandeaux blancs à chaque étage, RDC à double hauteur
   avec hall chaleureux, porte vitrée à deux vantaux qui s'ouvre
   vraiment quand quelqu'un entre ou sort, auvent blanc, marches.
   Toit blanc : verrière bleue en périphérie, anneau d'atrium orange,
   machines CVC. Socle blanc à terrasse, parapets, arbres.

   Le sol autour du bâtiment est une place sombre (base de maquette),
   clairement distincte du socle blanc — avec un chemin d'accès ambré.

   Les personnes sont articulées : jambes, bras, tête, ombre portée ;
   elles marchent, montent les marches, la porte s'ouvre, elles
   traversent le hall et s'estompent (et ressortent).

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
const DOOR_Z = TOWER / 2;

/* ---------- Palette ---------- */
const COLORS = {
  white: 0xf3f6fb,
  whiteDeep: 0xdde4ef,
  glass: 0x2f7fe8,
  glassDeep: 0x1d4f9e,
  mullion: 0x2f7fe8, // meneaux azur (référence)
  pier: 0xf3f6fb, // piédroits d'angle blancs (référence)
  glowWarm: 0xffb35c,
  accent: 0xff8a2a,
  plaza: 0x2b3448,
  plazaNight: 0x111827,
  skin: 0xe8c9a8,
  hair: 0x2a211c,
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
  { t: 0.0,  sky: 0xbcd3ec, sun: 0xffd9a6, sunI: 1.55, elev: 16, az: 305, glow: 0.3,  hemi: 0.55, ground: 0x2b3448 },
  { t: 0.3,  sky: 0xa9c9ef, sun: 0xffffff, sunI: 2.05, elev: 36, az: 274, glow: 0.12, hemi: 0.78, ground: 0x2b3448 },
  { t: 0.58, sky: 0xf0c49b, sun: 0xff9a48, sunI: 1.35, elev: 14, az: 244, glow: 0.55, hemi: 0.48, ground: 0x3a3140 },
  { t: 0.78, sky: 0x5b4a74, sun: 0xff7333, sunI: 0.75, elev: 5,  az: 232, glow: 1.05, hemi: 0.34, ground: 0x2a2433 },
  { t: 1.0,  sky: 0x0c1226, sun: 0x5b7fc0, sunI: 0.42, elev: 34, az: 272, glow: 1.75, hemi: 0.2,  ground: 0x111827 },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const DEG = Math.PI / 180;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/* ---------- Petites personnes ---------- */
const PERSON_COLORS = [
  0x22335c, 0x5a3d8f, 0xb5471f, 0x2f6b4f,
  0x7a1f33, 0x3d5a80, 0x8a6d1f, 0x33424f,
  0x1f5a63, 0x6b2d5a, 0x9a5a1f, 0x2d4a2d,
];
const PANTS_COLORS = [0x1b2436, 0x2a2f3a, 0x3a2a22, 0x24303c, 0x2e2622];

const TORSO_GEO = new THREE.CapsuleGeometry(0.052, 0.15, 3, 8);
const HEAD_GEO = new THREE.SphereGeometry(0.05, 10, 8);
const HAIR_GEO = new THREE.SphereGeometry(0.052, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55);
const LIMB_GEO = new THREE.CylinderGeometry(0.019, 0.015, 0.2, 6);
LIMB_GEO.translate(0, -0.1, 0); // pivot en haut (hanche / épaule)
const ARM_GEO = new THREE.CylinderGeometry(0.014, 0.011, 0.17, 6);
ARM_GEO.translate(0, -0.085, 0);
const SHADOW_GEO = new THREE.CircleGeometry(0.105, 16);

type PersonRig = {
  group: THREE.Group;
  hipL: THREE.Group;
  hipR: THREE.Group;
  shoulderL: THREE.Group;
  shoulderR: THREE.Group;
  torso: THREE.Mesh;
  head: THREE.Mesh;
  shadow: THREE.Mesh;
};

type Walker = {
  rig: PersonRig;
  path: THREE.Vector2[];
  speed: number;
  t: number;
  phase: number;
};

type Worker = {
  rig: PersonRig;
  phase: number;
  x: number;
  z: number;
  sitting?: boolean;
};

/* Postes des collaborateurs, par étage. */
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

/* ---------- Kit partagé : meubles + personnes articulées ----------
   Servi à la fois par la maquette complète (hero) et par la vue
   d'étage flottante (pages services) : mêmes bureaux, mêmes gens. */
type Track = <T extends { dispose(): void }>(x: T) => T;

function createSharedKit(track: Track) {
  const matTreeTrunk = track(new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.9, transparent: true }));
  const matLeaf = track(new THREE.MeshStandardMaterial({ color: 0x4d8f5d, roughness: 0.85, transparent: true }));
  const matLeaf2 = track(new THREE.MeshStandardMaterial({ color: 0x6aa86a, roughness: 0.85, transparent: true }));
  const matFurnWhite = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, transparent: true }));
  const matFurnDark = track(new THREE.MeshStandardMaterial({ color: 0x2b3242, roughness: 0.6, transparent: true }));
  const matSkin = track(new THREE.MeshStandardMaterial({ color: COLORS.skin, roughness: 0.62, transparent: true }));
  const matHair = track(new THREE.MeshStandardMaterial({ color: COLORS.hair, roughness: 0.8, transparent: true }));
  const matShadow = track(new THREE.MeshBasicMaterial({ color: 0x05080f, transparent: true, opacity: 0.26, depthWrite: false }));
  const personMats = PERSON_COLORS.map((c) =>
    track(new THREE.MeshStandardMaterial({ color: c, roughness: 0.72, transparent: true }))
  );
  const pantsMats = PANTS_COLORS.map((c) =>
    track(new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, transparent: true }))
  );

  const mkPerson = (colorIdx: number): PersonRig => {
    const g = new THREE.Group();
    const shirt = personMats[colorIdx % personMats.length];
    const pants = pantsMats[colorIdx % pantsMats.length];

    const torso = new THREE.Mesh(TORSO_GEO, shirt);
    torso.position.y = 0.3;
    g.add(torso);

    const head = new THREE.Mesh(HEAD_GEO, matSkin);
    head.position.y = 0.43;
    g.add(head);

    const hair = new THREE.Mesh(HAIR_GEO, matHair);
    hair.position.y = 0.435;
    hair.rotation.x = -0.08;
    g.add(hair);

    const hipL = new THREE.Group();
    hipL.position.set(-0.03, 0.22, 0);
    hipL.add(new THREE.Mesh(LIMB_GEO, pants));
    g.add(hipL);

    const hipR = new THREE.Group();
    hipR.position.set(0.03, 0.22, 0);
    hipR.add(new THREE.Mesh(LIMB_GEO, pants));
    g.add(hipR);

    const shoulderL = new THREE.Group();
    shoulderL.position.set(-0.068, 0.36, 0);
    shoulderL.add(new THREE.Mesh(ARM_GEO, shirt));
    g.add(shoulderL);

    const shoulderR = new THREE.Group();
    shoulderR.position.set(0.068, 0.36, 0);
    shoulderR.add(new THREE.Mesh(ARM_GEO, shirt));
    g.add(shoulderR);

    const shadow = new THREE.Mesh(SHADOW_GEO, matShadow);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.006;
    g.add(shadow);

    return { group: g, hipL, hipR, shoulderL, shoulderR, torso, head, shadow };
  };

  /* Meubles par étage */
  const deskGeo = track(new THREE.BoxGeometry(0.3, 0.035, 0.2));
  const deskLegGeo = track(new THREE.BoxGeometry(0.28, 0.11, 0.02));
  const screenGeo = track(new THREE.BoxGeometry(0.22, 0.14, 0.012));
  const chairGeo = track(new THREE.BoxGeometry(0.11, 0.11, 0.11));
  const bigTableGeo = track(new THREE.BoxGeometry(0.9, 0.045, 0.45));
  const sofaGeo = track(new THREE.BoxGeometry(0.5, 0.13, 0.24));
  const plantPotGeo = track(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 8));
  const softboxGeo = track(new THREE.BoxGeometry(0.5, 0.55, 0.05));
  const leaf2Geo = track(new THREE.SphereGeometry(0.13, 8, 6));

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

  return { matTreeTrunk, matLeaf, matLeaf2, matFurnWhite, matFurnDark, mkPerson, furnish };
}

/* Poses partagées : marche et travail sur place. */
const poseWalk = (rig: PersonRig, phase: number, amp = 1) => {
  const s = Math.sin(phase);
  rig.hipL.rotation.x = s * 0.58 * amp;
  rig.hipR.rotation.x = -s * 0.58 * amp;
  rig.shoulderL.rotation.x = -s * 0.5 * amp;
  rig.shoulderR.rotation.x = s * 0.5 * amp;
  rig.torso.rotation.z = Math.sin(phase) * 0.03 * amp;
  rig.head.rotation.y = Math.sin(phase * 0.5) * 0.08;
  return Math.abs(Math.sin(phase)) * 0.012 * amp;
};

const poseIdle = (rig: PersonRig, seconds: number, phase: number) => {
  const b = Math.sin(seconds * 1.6 + phase);
  rig.hipL.rotation.x = 0.02;
  rig.hipR.rotation.x = -0.02;
  rig.shoulderL.rotation.x = -1.05 + b * 0.06;
  rig.shoulderR.rotation.x = -1.05 - b * 0.06;
  rig.shoulderL.rotation.z = 0.08;
  rig.shoulderR.rotation.z = -0.08;
  rig.torso.rotation.x = 0.06;
  rig.head.rotation.y = Math.sin(seconds * 0.5 + phase) * 0.22;
  return Math.abs(b) * 0.004;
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
  const matWhite = track(new THREE.MeshStandardMaterial({ color: COLORS.white, roughness: 0.6, metalness: 0.02, transparent: true }));
  const matWhiteDeep = track(new THREE.MeshStandardMaterial({ color: COLORS.whiteDeep, roughness: 0.55, metalness: 0.05, transparent: true }));
  const matMullion = track(new THREE.MeshStandardMaterial({ color: COLORS.mullion, roughness: 0.32, metalness: 0.3, transparent: true }));
  const matPier = track(new THREE.MeshStandardMaterial({ color: COLORS.pier, roughness: 0.5, metalness: 0.04, transparent: true }));
  const matPlaza = track(new THREE.MeshStandardMaterial({ color: COLORS.plaza, roughness: 0.82, metalness: 0.08, transparent: true }));
  const matPlazaRim = track(new THREE.MeshBasicMaterial({ color: 0xcfdaf0, transparent: true, opacity: 0.28 }));
  const matPath = track(
    new THREE.MeshStandardMaterial({
      color: COLORS.accent, emissive: new THREE.Color(COLORS.accent), emissiveIntensity: 0.3,
      roughness: 0.7, transparent: true,
    })
  );
  const matHVAC = track(new THREE.MeshStandardMaterial({ color: 0xc4cad4, roughness: 0.5, metalness: 0.3, transparent: true }));
  const matVent = track(new THREE.MeshStandardMaterial({ color: 0x6a7688, roughness: 0.6, metalness: 0.4, transparent: true }));

  /* Meubles et personnes : kit partagé avec la vue d'étage. */
  const {
    matTreeTrunk, matLeaf, matLeaf2, matFurnWhite, matFurnDark,
    mkPerson, furnish,
  } = createSharedKit(track);

  /* Coque : matériaux qui fondent quand le bâtiment passe au fond
     (les intérieurs chauds, eux, restent à pleine puissance). */
  const shellMats = [
    matWhite, matWhiteDeep, matMullion, matPier, matPlaza, matPlazaRim, matPath,
    matTreeTrunk, matLeaf, matLeaf2, matFurnWhite, matFurnDark, matHVAC, matVent,
  ];

  /* ---------- Sol : place sombre, base de maquette ----------
     Surface réduite à 60 % de la version d'origine (rayon × √0,6) :
     la place noire ne doit rester qu'une assise autour du socle. */
  const PLAZA_R = 8.2 * Math.sqrt(0.6); // ≈ 6,35
  const ground = new THREE.Mesh(track(new THREE.CircleGeometry(PLAZA_R, 72)), matPlaza);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Anneaux de repérage (esprit maquette d'architecte), à la même échelle
  const ringGeoA = track(new THREE.RingGeometry(PLAZA_R * 0.915, PLAZA_R * 0.932, 96));
  const ringA = new THREE.Mesh(ringGeoA, matPlazaRim);
  ringA.rotation.x = -Math.PI / 2;
  ringA.position.y = 0.006;
  group.add(ringA);
  const ringGeoB = track(new THREE.RingGeometry(PLAZA_R * 0.591, PLAZA_R * 0.605, 96));
  const ringB = new THREE.Mesh(ringGeoB, matPlazaRim);
  ringB.rotation.x = -Math.PI / 2;
  ringB.position.y = 0.006;
  group.add(ringB);

  // Graduations radiales sur le pourtour
  const tickGeo = track(new THREE.BoxGeometry(0.02, 0.012, 0.22));
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const tick = new THREE.Mesh(tickGeo, matPlazaRim);
    tick.position.set(Math.sin(a) * (PLAZA_R - 0.24), 0.008, Math.cos(a) * (PLAZA_R - 0.24));
    tick.rotation.y = a;
    group.add(tick);
  }

  // Chemin d'accès ambré, des marches vers la rue
  const path = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.014, 1.6)), matPath);
  path.position.set(DOOR_X, 0.012, 4.3);
  group.add(path);
  const pathLineGeo = track(new THREE.BoxGeometry(0.02, 0.012, 1.6));
  for (const dx of [-0.62, 0.62]) {
    const line = new THREE.Mesh(pathLineGeo, matPlazaRim);
    line.position.set(DOOR_X + dx, 0.01, 4.3);
    group.add(line);
  }

  // Ombre douce sous le socle (occlusion ambiante)
  const ao = new THREE.Mesh(
    track(new THREE.CircleGeometry(4.35, 48)),
    track(new THREE.MeshBasicMaterial({ color: 0x05080f, transparent: true, opacity: 0.22, depthWrite: false }))
  );
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.007;
  group.add(ao);

  /* ---------- Socle : plateforme + terrasse + parapet ---------- */
  const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(PLINTH, PLINTH_H, PLINTH)), matWhite);
  plinth.position.y = PLINTH_H / 2;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Bordure claire du socle
  const plinthTrim = new THREE.Mesh(
    track(new THREE.BoxGeometry(PLINTH + 0.08, 0.035, PLINTH + 0.08)),
    matWhiteDeep
  );
  plinthTrim.position.y = PLINTH_H - 0.02;
  group.add(plinthTrim);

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

  /* ---------- LA PORTE : encadrement + vantaux qui s'ouvrent + auvent ---------- */
  const doorGroup = new THREE.Group();
  // Encadrement sombre encastré dans la façade
  const doorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.16, 1.03, 0.1)), matFurnDark);
  doorFrame.position.set(0, 0.515, TOWER / 2 - 0.04);
  doorGroup.add(doorFrame);

  const matDoorGlass = track(
    new THREE.MeshStandardMaterial({
      color: 0xffd9a3,
      emissive: new THREE.Color(COLORS.glowWarm),
      emissiveIntensity: 0.55,
      roughness: 0.22,
      metalness: 0.1,
      transparent: true,
      opacity: 0.9,
    })
  );
  const doorLeafGeo = track(new THREE.BoxGeometry(0.48, 0.9, 0.03));
  const handleGeo = track(new THREE.BoxGeometry(0.022, 0.15, 0.022));

  // Chaque vantail pivote autour de son bord extérieur.
  const makeLeaf = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.5, 0.47, TOWER / 2 + 0.02);
    const leaf = new THREE.Mesh(doorLeafGeo, matDoorGlass);
    leaf.position.x = -side * 0.24;
    pivot.add(leaf);
    const handle = new THREE.Mesh(handleGeo, matFurnDark);
    handle.position.set(-side * 0.05, 0, 0.035);
    pivot.add(handle);
    return pivot;
  };
  const leafL = makeLeaf(-1);
  const leafR = makeLeaf(1);
  doorGroup.add(leafL, leafR);

  // Auvent blanc au-dessus de la porte
  const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(1.42, 0.075, 0.58)), matWhite);
  canopy.position.set(0, 1.07, TOWER / 2 + 0.24);
  canopy.castShadow = true;
  doorGroup.add(canopy);
  // Deux fines tiges de l'auvent
  for (const dx of [-0.55, 0.55]) {
    const rod = new THREE.Mesh(track(new THREE.BoxGeometry(0.025, 0.025, 0.5)), matWhiteDeep);
    rod.position.set(dx, 0.86, TOWER / 2 + 0.24);
    doorGroup.add(rod);
  }
  doorGroup.position.x = DOOR_X;
  group.add(doorGroup);

  /* ---------- Meneaux azur : instanciés, hauteur réelle par étage ---------- */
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
      // 5 meneaux verticaux (référence : trame serrée)
      for (let i = 1; i <= 5; i++) {
        const along = -TOWER / 2 + (TOWER * i) / 6;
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
      const rails = f === 0 ? [0.08, h / 2, h - 0.08] : [0.08, h - 0.08];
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
  const mullionGeo = track(new THREE.BoxGeometry(0.04, 1, 0.05));
  const mullions = new THREE.InstancedMesh(mullionGeo, matMullion, mullionTransforms.length);
  mullionTransforms.forEach((m, i) => mullions.setMatrixAt(i, m));
  mullions.instanceMatrix.needsUpdate = true;
  mullions.castShadow = true;
  group.add(mullions);

  /* ---------- Piédroits d'angle blancs : instanciés ---------- */
  const colGeo = track(new THREE.BoxGeometry(0.13, 1, 0.13));
  const cornerXY: number[] = [TOWER / 2 - 0.065, -TOWER / 2 + 0.065];
  let colCount = 0;
  for (let f = 0; f < FLOORS; f++) colCount += 4;
  const columns = new THREE.InstancedMesh(colGeo, matPier, colCount);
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

  /* ---------- Étages : verre + bandeau blanc + lueur intérieure ---------- */
  const slabGeo = track(new THREE.BoxGeometry(TOWER + 0.14, 0.12, TOWER + 0.14));

  const floors: FloorParts[] = [];
  for (let f = 0; f < FLOORS; f++) {
    const h = FLOOR_HS[f];
    const yMid = floorY(f) + h / 2;
    const baseGlassOpacity = f === 0 ? 0.34 : 0.52;
    const glassMat = track(
      new THREE.MeshStandardMaterial({
        color: COLORS.glass,
        metalness: 0.75,
        roughness: 0.12,
        transparent: true,
        opacity: baseGlassOpacity,
        envMapIntensity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const glassMeshes: THREE.Mesh[] = [];
    const glassGeoZ = track(new THREE.BoxGeometry(TOWER - 0.06, h - 0.16, 0.035));
    const glassGeoX = track(new THREE.BoxGeometry(0.035, h - 0.16, TOWER - 0.06));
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

    // Bandeau blanc : dalle débordante, bien visible en façade
    const slabMat = track(
      new THREE.MeshStandardMaterial({
        color: COLORS.white,
        roughness: 0.6,
        metalness: 0.02,
        transparent: true,
        opacity: 1,
      })
    );
    const slab = new THREE.Mesh(slabGeo, slabMat);
    slab.position.set(0, floorY(f) + 0.02, 0);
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
    const glowGeo = track(new THREE.BoxGeometry(TOWER - 0.34, h - 0.3, TOWER - 0.34));
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.set(0, yMid, 0);
    glow.renderOrder = 1;
    group.add(glow);

    floors.push({ glassMeshes, glassMat, slab, slabMat, glowMat, furnishing: null, ghostTarget: 1 });
  }

  /* ---------- Toit : parapet, verrières, atrium, machines ---------- */
  const roof = new THREE.Group();
  roof.position.y = ROOF_Y;
  const matRoofWhite = track(new THREE.MeshStandardMaterial({ color: COLORS.white, roughness: 0.6, transparent: true }));
  const matSkyGlass = track(
    new THREE.MeshStandardMaterial({
      color: 0x7fb4ff, metalness: 0.65, roughness: 0.14, transparent: true, opacity: 0.82,
    })
  );
  const matAtrium = track(
    new THREE.MeshStandardMaterial({
      color: 0xffb020, emissive: 0xff9a2e, emissiveIntensity: 1.2, roughness: 0.55, transparent: true,
    })
  );
  const matAtriumBlue = track(
    new THREE.MeshStandardMaterial({
      color: 0x66b8ff, emissive: 0x2f7fe8, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.4, transparent: true,
    })
  );
  const matRoofHVAC = track(new THREE.MeshStandardMaterial({ color: 0xc4cad4, roughness: 0.5, metalness: 0.3, transparent: true }));

  const roofSlab = new THREE.Mesh(slabGeo, matRoofWhite);
  roofSlab.castShadow = true;
  roof.add(roofSlab);

  // Parapet de toit : quatre rebords blancs
  const roofParapetGeo = track(new THREE.BoxGeometry(TOWER + 0.14, 0.14, 0.08));
  for (const [rx, rz, rot] of [
    [0, TOWER / 2 + 0.03, 0],
    [0, -TOWER / 2 - 0.03, 0],
    [TOWER / 2 + 0.03, 0, 1],
    [-TOWER / 2 - 0.03, 0, 1],
  ] as const) {
    const p = new THREE.Mesh(roofParapetGeo, matRoofWhite);
    if (rot) p.rotation.y = Math.PI / 2;
    p.position.set(rx, 0.07, rz);
    roof.add(p);
  }

  // Verrière bleue en périphérie (deux côtés, comme la référence)
  const skyStripA = new THREE.Mesh(track(new THREE.BoxGeometry(2.7, 0.07, 0.46)), matSkyGlass);
  skyStripA.position.set(0.05, 0.11, -TOWER / 2 + 0.34);
  roof.add(skyStripA);
  const skyStripB = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.07, 2.7)), matSkyGlass);
  skyStripB.position.set(TOWER / 2 - 0.34, 0.11, 0.05);
  roof.add(skyStripB);

  // Anneau d'atrium orange + cœur bleu (référence)
  const atriumFrameGeo = track(new THREE.BoxGeometry(1.36, 0.12, 0.12));
  for (const [ax, az, rot] of [
    [0, 0.62, 0], [0, -0.62, 0], [0.62, 0, 1], [-0.62, 0, 1],
  ] as const) {
    const bar = new THREE.Mesh(atriumFrameGeo, matAtrium);
    if (rot) bar.rotation.y = Math.PI / 2;
    bar.position.set(ax, 0.12, az);
    roof.add(bar);
  }
  const atriumBlue = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 0.07, 1.0)), matAtriumBlue);
  atriumBlue.position.y = 0.09;
  roof.add(atriumBlue);

  // Machines CVC avec grilles
  const hvacGeo = track(new THREE.BoxGeometry(0.52, 0.24, 0.4));
  const ventGeo = track(new THREE.BoxGeometry(0.4, 0.012, 0.025));
  for (const [hx, hz] of [[-1.22, -1.24], [-0.55, -1.24], [1.15, 1.22]] as const) {
    const hvac = new THREE.Mesh(hvacGeo, matRoofHVAC);
    hvac.position.set(hx, 0.18, hz);
    hvac.castShadow = true;
    roof.add(hvac);
    for (let v = 0; v < 3; v++) {
      const vent = new THREE.Mesh(ventGeo, matVent);
      vent.position.set(hx - 0.1 + v * 0.1, 0.305, hz);
      roof.add(vent);
    }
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
    const l2 = new THREE.Mesh(leaf2Geo, matLeaf2);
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
    [-PLINTH / 2 + 0.42, PLINTH / 2 - 0.42],
    [PLINTH / 2 - 0.42, PLINTH / 2 - 0.42],
  ] as const) {
    const pot = new THREE.Mesh(potGeo, matWhiteDeep);
    pot.position.set(px, PLINTH_H + 0.07, pz);
    group.add(pot);
    const p1 = new THREE.Mesh(leaf2Geo, matLeaf);
    p1.position.set(px, PLINTH_H + 0.28, pz);
    group.add(p1);
  }

  /* Meubles et personnes : voir le kit partagé createSharedKit. */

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
    const rig = mkPerson(i);
    rig.group.visible = false;
    group.add(rig.group);
    const startT =
      i === 0 ? 0.25 + Math.random() * 0.3 :
      i === 3 ? 0.55 + Math.random() * 0.25 :
      -Math.random() * 1.2 - i * 0.2;
    walkers.push({ rig, path, speed: 0.55 + (i % 3) * 0.14, t: startT, phase: Math.random() * 6 });
  });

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
    const inside = clamp01((1.45 - z) / 0.55);
    return Math.min(head, 1 - inside * 0.98);
  };

  /* Collaborateurs au travail (étage exposé) */

  const workers: Worker[] = [];
  const ensureWorkers = (floor: number) => {
    if (workers.length) return;
    const anchors = workerAnchors[floor] ?? workerAnchors[1];
    anchors.forEach(([x, z], i) => {
      const rig = mkPerson(i + 3);
      rig.group.visible = false;
      rig.group.scale.multiplyScalar(1.45);
      group.add(rig.group);
      workers.push({ rig, phase: i * 1.7, x, z });
    });
  };

  /* Deux personnes qui discutent sur la terrasse (vie du lieu). */
  const terracePeople: Array<{ rig: PersonRig; x: number; z: number; ry: number; phase: number }> = [];
  for (const [x, z, ry] of [
    [-2.05, 2.35, 0.7],
    [-1.55, 2.5, -0.5],
  ] as const) {
    const rig = mkPerson(5 + terracePeople.length * 3);
    rig.group.position.set(x, PLINTH_H + 0.02, z);
    rig.group.rotation.y = ry;
    group.add(rig.group);
    terracePeople.push({ rig, x, z, ry, phase: terracePeople.length * 1.4 });
  }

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
  const baseGlassOpacity = (f: number) => (f === 0 ? 0.34 : 0.52);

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
  let lastSeconds = 0;
  let doorAngle = 0;

  const update = (seconds: number, dayT: number) => {
    const day = sampleDay(dayT);
    const dt = Math.min(0.05, Math.max(0, seconds - lastSeconds));
    lastSeconds = seconds;

    // Environnement IBL : fort le jour, presque éteint la nuit —
    // sinon les façades restent claires et masquent les fenêtres allumées.
    const sc = group.parent as THREE.Scene | null;
    if (sc && "environmentIntensity" in sc) {
      sc.environmentIntensity = lerp(1, 0.12, day.night);
    }

    // Ciel, place, soleil
    sky.copy(day.sky);
    matPlaza.color.copy(day.ground);
    matPath.emissiveIntensity = 0.3 + day.night * 0.9;
    matPlazaRim.opacity = 0.28 - day.night * 0.1;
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
    tmpA.setHex(COLORS.glass);
    tmpB.setHex(COLORS.glassDeep);
    const glassNight = tmpA.lerp(tmpB, day.night).clone();
    floors.forEach((f, i) => {
      const boost = cutaway != null && i === cutaway ? 1.5 : 1;
      f.glowMat.emissiveIntensity = (0.2 + day.glow * 0.5) * boost;
      f.glassMat.envMapIntensity = lerp(0.85, 0.2, day.night);
      f.glassMat.color.copy(glassNight);
    });
    matAtrium.emissiveIntensity = 0.7 + day.glow * 1.1;
    matDoorGlass.emissiveIntensity = 0.4 + day.glow * 1.3;

    /* Transitions écorché ←→ fermé, et fondu de coque */
    cutawayMix += (cutawayTarget - cutawayMix) * 0.06;
    ghostMix += (ghostTarget - ghostMix) * 0.06;
    for (const m of shellMats) {
      m.opacity += (ghostMix - m.opacity) * 0.08;
    }
    /* Meneaux et piédroits : en mode écorché ils s'effacent aussi,
       sinon la tour reste une cage qui masque l'étage ouvert. */
    const cageTarget = (cutaway == null ? 1 : 0.12) * ghostMix;
    matMullion.opacity += (cageTarget - matMullion.opacity) * 0.08;
    mullions.visible = matMullion.opacity > 0.04;
    const pierTarget = (cutaway == null ? 1 : 0.3) * ghostMix;
    matPier.opacity += (pierTarget - matPier.opacity) * 0.08;
    columns.visible = matPier.opacity > 0.04;
    floors.forEach((f, i) => {
      const exposed = cutaway != null && i === cutaway;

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
    for (const m of [matRoofWhite, matSkyGlass, matAtrium, matAtriumBlue, matRoofHVAC]) {
      const target = m === matSkyGlass ? roofTarget * 0.82 : roofTarget;
      m.opacity += (target - m.opacity) * 0.08;
    }
    roof.visible = matRoofWhite.opacity > 0.03;

    /* Passants : entrées et sorties continues par la porte */
    let doorNear = false;
    walkers.forEach((w) => {
      w.t += dt * 0.32 * w.speed;
      if (w.t > 1.25) w.t = -Math.random() * 0.7;
      const t = Math.min(1, Math.max(0, w.t));
      const seg = Math.min(w.path.length - 2, Math.floor(t * (w.path.length - 1)));
      const lt = t * (w.path.length - 1) - seg;
      v2a.copy(w.path[seg]).lerp(v2b.copy(w.path[seg + 1]), lt);
      const fade = pathFade(t, v2a.y);
      const rig = w.rig;
      rig.group.visible = fade > 0.02;
      w.phase += dt * (6.5 * w.speed);
      const bob = poseWalk(rig, w.phase);
      rig.group.position.set(v2a.x, walkerY(v2a.y) + bob, v2a.y);
      rig.shadow.position.y = -bob + 0.006;
      rig.group.scale.setScalar(Math.max(0.001, fade));
      const dir = v2b.copy(w.path[seg + 1]).sub(v2a);
      if (dir.lengthSq() > 0.0001) rig.group.rotation.y = Math.atan2(dir.x, dir.y);

      // La porte s'ouvre dès que quelqu'un approche (ou vient de sortir)
      const d = Math.hypot(v2a.x - DOOR_X, v2a.y - DOOR_Z);
      if (fade > 0.25 && d < 1.35 && v2a.y > 0.85) doorNear = true;
    });

    /* Vantaux : ouverture douce, retour au repos */
    const doorTarget = doorNear ? 1.85 : 0;
    doorAngle += (doorTarget - doorAngle) * (doorNear ? 0.16 : 0.08);
    leafL.rotation.y = -doorAngle;
    leafR.rotation.y = doorAngle;

    /* Collaborateurs : au travail dans la section exposée */
    const fy = floorY(cutaway ?? 1) + 0.12;
    workers.forEach((w) => {
      const rig = w.rig;
      rig.group.visible = cutaway != null && cutawayMix > 0.3;
      if (!rig.group.visible) return;
      const bob = poseIdle(rig, seconds, w.phase);
      rig.group.position.set(w.x, fy + bob, w.z);
      rig.shadow.position.y = -bob + 0.006;
      rig.group.rotation.y = Math.sin(seconds * 0.4 + w.phase) * 0.2;
    });

    /* Discussion sur la terrasse */
    terracePeople.forEach((p, i) => {
      const b = poseIdle(p.rig, seconds, p.phase);
      p.rig.group.position.set(p.x, PLINTH_H + 0.02 + b, p.z);
      p.rig.group.rotation.y = p.ry + Math.sin(seconds * 0.35 + p.phase) * 0.12;
      p.rig.shadow.position.y = -b + 0.006;
      p.rig.group.visible = cutaway == null || cutaway === 0;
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

/* =====================================================================
   VUE D'ÉTAGE — le département seul, posé comme une maquette flottante.

   Conformément à l'esquisse : on ne montre QUE l'étage concerné (pas
   le bas du bâtiment) : la dalle blanche en contrebas, les piédroits
   coupés aux angles, un rappel de verre azur sur les deux côtés du
   fond, les meubles du département, les collaborateurs au travail et
   un visiteur qui traverse. La dalle flotte doucement au-dessus de son
   ombre. Rendu sur fond transparent : la page place son propre décor.
   ===================================================================== */

export type FloorStage = {
  group: THREE.Group;
  /** Fait vivre l'étage (collaborateurs, visiteur, flottement). */
  update: (seconds: number) => void;
  dispose: () => void;
};

export function createFloorStage(floor: number): FloorStage {
  const group = new THREE.Group();
  const disposables: Array<{ dispose(): void }> = [];
  const track = <T extends { dispose(): void }>(x: T): T => {
    disposables.push(x);
    return x;
  };
  const { mkPerson, furnish } = createSharedKit(track);

  /* ---------- La dalle de l'étage ---------- */
  const matSlab = track(new THREE.MeshStandardMaterial({ color: COLORS.white, roughness: 0.6, metalness: 0.02 }));
  const matSlabTrim = track(new THREE.MeshStandardMaterial({ color: COLORS.whiteDeep, roughness: 0.55, metalness: 0.05 }));
  const matPier = track(new THREE.MeshStandardMaterial({ color: COLORS.pier, roughness: 0.5, metalness: 0.04 }));
  const matMullion = track(new THREE.MeshStandardMaterial({ color: COLORS.mullion, roughness: 0.32, metalness: 0.3 }));
  const matGlass = track(
    new THREE.MeshStandardMaterial({
      color: COLORS.glass, metalness: 0.7, roughness: 0.14,
      transparent: true, opacity: 0.3, envMapIntensity: 0.9, side: THREE.DoubleSide, depthWrite: false,
    })
  );
  const matMark = track(
    new THREE.MeshStandardMaterial({
      color: COLORS.accent, emissive: new THREE.Color(COLORS.accent), emissiveIntensity: 0.55, roughness: 0.6,
    })
  );

  const SLAB_H = 0.16;
  const slab = new THREE.Mesh(track(new THREE.BoxGeometry(TOWER + 0.14, SLAB_H, TOWER + 0.14)), matSlab);
  slab.position.y = 0;
  slab.castShadow = true;
  slab.receiveShadow = true;
  group.add(slab);

  // Bandeau blanc qui court sous la dalle (détail de façade de la tour)
  const trim = new THREE.Mesh(
    track(new THREE.BoxGeometry(TOWER + 0.2, 0.05, TOWER + 0.2)),
    matSlabTrim
  );
  trim.position.y = -SLAB_H / 2 - 0.015;
  group.add(trim);

  // Piédroits d'angle coupés : la signature de la tour, tronquée
  const PIER_H = 0.5;
  const pierGeo = track(new THREE.BoxGeometry(0.13, PIER_H, 0.13));
  const cornerXY = [TOWER / 2 - 0.065, -TOWER / 2 + 0.065];
  for (const cx of cornerXY) {
    for (const cz of cornerXY) {
      const pier = new THREE.Mesh(pierGeo, matPier);
      pier.position.set(cx, SLAB_H / 2 + PIER_H / 2, cz);
      pier.castShadow = true;
      group.add(pier);
    }
  }

  // Verre azur + meneaux sur les deux côtés du fond (-z et -x)
  const GLASS_H = 0.46;
  const glassZ = new THREE.Mesh(track(new THREE.BoxGeometry(TOWER - 0.06, GLASS_H, 0.035)), matGlass);
  glassZ.position.set(0, SLAB_H / 2 + GLASS_H / 2, -TOWER / 2 + 0.03);
  glassZ.renderOrder = 2;
  group.add(glassZ);
  const glassX = new THREE.Mesh(track(new THREE.BoxGeometry(0.035, GLASS_H, TOWER - 0.06)), matGlass);
  glassX.position.set(-TOWER / 2 + 0.03, SLAB_H / 2 + GLASS_H / 2, 0);
  glassX.renderOrder = 2;
  group.add(glassX);
  const mullGeo = track(new THREE.BoxGeometry(0.04, GLASS_H, 0.05));
  for (let i = 1; i <= 5; i++) {
    const along = -TOWER / 2 + (TOWER * i) / 6;
    const mZ = new THREE.Mesh(mullGeo, matMullion);
    mZ.position.set(along, SLAB_H / 2 + GLASS_H / 2, -TOWER / 2 + 0.03);
    group.add(mZ);
    const mX = new THREE.Mesh(mullGeo, matMullion);
    mX.rotation.y = Math.PI / 2;
    mX.position.set(-TOWER / 2 + 0.03, SLAB_H / 2 + GLASS_H / 2, along);
    group.add(mX);
  }

  // Marqueur d'étage ambré, sur l'arête avant de la dalle
  const mark = new THREE.Mesh(track(new THREE.BoxGeometry(0.66, 0.035, 0.055)), matMark);
  mark.position.set(TOWER / 2 + 0.055, SLAB_H / 2, -TOWER / 2 + 0.42);
  mark.rotation.y = Math.PI / 2;
  group.add(mark);

  /* ---------- Le contenu de l'étage ---------- */
  const kit = furnish(floor);
  kit.position.y = SLAB_H / 2; // pose les meubles sur la dalle
  group.add(kit);

  /* Collaborateurs au travail */
  const anchors = workerAnchors[floor] ?? workerAnchors[1];
  const workers: Worker[] = [];
  anchors.forEach(([x, z], i) => {
    const rig = mkPerson(i + 3);
    rig.group.scale.multiplyScalar(1.45);
    group.add(rig.group);
    workers.push({ rig, phase: i * 1.7, x, z });
  });

  /* Un visiteur traverse l'étage en boucle */
  const visitorRig = mkPerson(1);
  const visitor = { rig: visitorRig };
  group.add(visitor.rig.group);
  const loop: Array<[number, number]> = [
    [-TOWER / 2 + 0.42, TOWER / 2 - 0.42],
    [TOWER / 2 - 0.42, TOWER / 2 - 0.42],
    [TOWER / 2 - 0.42, -TOWER / 2 + 0.42],
    [-TOWER / 2 + 0.42, -TOWER / 2 + 0.42],
  ];
  let visitorT = 0;

  /* ---------- Lumière : fin d'après-midi douce ---------- */
  const key = new THREE.DirectionalLight(0xffe3c0, 2.0);
  key.position.set(3.4, 5.2, 2.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  key.shadow.camera.far = 20;
  key.shadow.bias = -0.0015;
  group.add(key);
  const fill = new THREE.HemisphereLight(0xdfeaff, 0xb9bec9, 0.85);
  group.add(fill);

  /* Ombre portée de la dalle flottante */
  const shadowMat = track(
    new THREE.MeshBasicMaterial({ color: 0x05080f, transparent: true, opacity: 0.16, depthWrite: false })
  );
  const shadowDisc = new THREE.Mesh(track(new THREE.CircleGeometry(TOWER * 0.68, 40)), shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = -1.0;
  group.add(shadowDisc);

  const update = (seconds: number) => {
    // Flottement très doux de la dalle
    const bob = Math.sin(seconds * 0.5) * 0.03;
    group.position.y = bob;
    shadowDisc.position.y = -1.0 - bob * 0.4;
    shadowMat.opacity = 0.16 - bob * 0.6;

    // Collaborateurs au travail
    workers.forEach((w) => {
      const b = poseIdle(w.rig, seconds, w.phase);
      w.rig.group.position.set(w.x, SLAB_H / 2 + 0.04 + b, w.z);
      w.rig.shadow.position.y = -b + 0.006;
      w.rig.group.rotation.y = Math.sin(seconds * 0.4 + w.phase) * 0.2;
    });

    // Le visiteur fait le tour de l'étage
    visitorT = (visitorT + 0.0011) % 1;
    const segF = visitorT * loop.length;
    const seg = Math.floor(segF) % loop.length;
    const lt = segF - Math.floor(segF);
    const [x0, z0] = loop[seg];
    const [x1, z1] = loop[(seg + 1) % loop.length];
    const vx = lerp(x0, x1, smooth(lt));
    const vz = lerp(z0, z1, smooth(lt));
    const vb = poseWalk(visitor.rig, seconds * 5.2);
    visitor.rig.group.position.set(vx, SLAB_H / 2 + 0.04 + vb, vz);
    visitor.rig.shadow.position.y = -vb + 0.006;
    const dx = x1 - x0;
    const dz = z1 - z0;
    if (Math.abs(dx) + Math.abs(dz) > 0.0001) {
      visitor.rig.group.rotation.y = Math.atan2(dx, dz);
    }
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return { group, update, dispose };
}
