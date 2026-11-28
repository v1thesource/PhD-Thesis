/**
 * Three.js 3D Lattice Crystallography Controller, Radioparagenesis Simulator & Viewport Controls
 */

import { state, syncHashFromState, markUserNavigated } from './state.js';

let latticeScene = null;
let latticeCamera = null;
let latticeRenderer = null;
let centralDopantAtom = null;
let zrCationSpheres = [];
let oAnionSpheres = [];
let vectorArrowGroup = null;
let bondGroup = null;
let latticeGroup = null;
let borderLine = null;
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };
let targetRotationX = 0.2;
let targetRotationY = 0.0;
let cameraDistance = 10.0;
const minCameraDistance = 4.0;
const maxCameraDistance = 22.0;

let isLatticeAnimating = false;
let latticeAnimationFrameId = null;
let isAutoRotating = true;
let showStressVectors = true;
let decayTourTimerId = null;

let raycaster = null;
let mouse = null;
let hoveredAtomMesh = null;
let atomTooltipEl = null;

export const POLYMORPH_DATA = {
  monoclinic: {
    id: 'monoclinic',
    name: 'Monoclinic Baddeleyite',
    formula: 'm-ZrO₂',
    spaceGroup: 'P2₁/c',
    spaceGroupNumber: 14,
    latexSpaceGroup: 'P2_1/c',
    system: 'Monoclinic',
    stability: '0 – 1205 K (Ground State)',
    a: 5.1507,
    b: 5.2028,
    c: 5.3156,
    alpha: 90,
    beta: 99.23,
    gamma: 90,
    volume: 140.63,
    volPerFU: 35.15,
    density: 5.73,
    bulkModulus: 190.87,
    coordinationZr: '7-fold (broken bond at ~3.7 Å)',
    coordinationO: '3-fold planar (O1) & 4-fold tetrahedral (O2)',
    brokenBondDistance: '3.70 Å',
    description: 'Ground state under ambient conditions. Features 7-fold Zr coordination resulting from a broken bond at ~3.7 Å. Undergoes diffusionless martensitic shear into tetragonal upon heating.',
    cations: [
      { u: 0.2754, v: 0.0395, w: 0.2083, wyckoff: '4e', label: 'Zr(1)' },
      { u: 0.7246, v: 0.5395, w: 0.2917, wyckoff: '4e', label: 'Zr(2)' },
      { u: 0.7246, v: 0.9605, w: 0.7917, wyckoff: '4e', label: 'Zr(3)' },
      { u: 0.2754, v: 0.4605, w: 0.7083, wyckoff: '4e', label: 'Zr(4)' }
    ],
    anions: [
      { u: 0.0700, v: 0.3317, w: 0.3477, wyckoff: '4e', label: 'O1(1)', coord: '3-fold planar' },
      { u: 0.9300, v: 0.8317, w: 0.1523, wyckoff: '4e', label: 'O1(2)', coord: '3-fold planar' },
      { u: 0.9300, v: 0.6683, w: 0.6523, wyckoff: '4e', label: 'O1(3)', coord: '3-fold planar' },
      { u: 0.0700, v: 0.1683, w: 0.8477, wyckoff: '4e', label: 'O1(4)', coord: '3-fold planar' },
      { u: 0.4416, v: 0.7569, w: 0.4792, wyckoff: '4e', label: 'O2(1)', coord: '4-fold tetrahedral' },
      { u: 0.5584, v: 0.2569, w: 0.0208, wyckoff: '4e', label: 'O2(2)', coord: '4-fold tetrahedral' },
      { u: 0.5584, v: 0.2431, w: 0.5208, wyckoff: '4e', label: 'O2(3)', coord: '4-fold tetrahedral' },
      { u: 0.4416, v: 0.7431, w: 0.9792, wyckoff: '4e', label: 'O2(4)', coord: '4-fold tetrahedral' }
    ]
  },
  tetragonal: {
    id: 'tetragonal',
    name: 'Tetragonal Zirconia',
    formula: 't-ZrO₂',
    spaceGroup: 'P4₂/nmc',
    spaceGroupNumber: 137,
    latexSpaceGroup: 'P4_2/nmc',
    system: 'Tetragonal',
    stability: '1205 – 2377 K (Autostabilized ≥ 2.5 GPa or < 30 nm)',
    a: 5.074,
    b: 5.074,
    c: 5.188,
    alpha: 90,
    beta: 90,
    gamma: 90,
    volume: 133.52,
    volPerFU: 33.38,
    density: 6.10,
    bulkModulus: 169.94,
    coordinationZr: '8-fold (distorted: 4 @ 2.07 Å, 4 @ 2.46 Å)',
    coordinationO: '4-fold distorted tetrahedral',
    brokenBondDistance: 'None (8-fold bonded)',
    description: 'High-temperature phase autostabilized in LWR fuel cladding inner oxide by ~2.5 GPa compressive stress. Oxygen ions are displaced along [001] relative to ideal fluorite.',
    cations: [
      { u: 0.0, v: 0.0, w: 0.0, wyckoff: '4c', label: 'Zr(1)' },
      { u: 0.5, v: 0.5, w: 0.0, wyckoff: '4c', label: 'Zr(2)' },
      { u: 0.5, v: 0.0, w: 0.5, wyckoff: '4c', label: 'Zr(3)' },
      { u: 0.0, v: 0.5, w: 0.5, wyckoff: '4c', label: 'Zr(4)' }
    ],
    anions: [
      { u: 0.25, v: 0.25, w: 0.2044, wyckoff: '8d', label: 'O(1)', coord: '4-fold' },
      { u: 0.75, v: 0.75, w: 0.2044, wyckoff: '8d', label: 'O(2)', coord: '4-fold' },
      { u: 0.75, v: 0.25, w: 0.7956, wyckoff: '8d', label: 'O(3)', coord: '4-fold' },
      { u: 0.25, v: 0.75, w: 0.7956, wyckoff: '8d', label: 'O(4)', coord: '4-fold' },
      { u: 0.75, v: 0.25, w: 0.2956, wyckoff: '8d', label: 'O(5)', coord: '4-fold' },
      { u: 0.25, v: 0.75, w: 0.2956, wyckoff: '8d', label: 'O(6)', coord: '4-fold' },
      { u: 0.25, v: 0.25, w: 0.7044, wyckoff: '8d', label: 'O(7)', coord: '4-fold' },
      { u: 0.75, v: 0.75, w: 0.7044, wyckoff: '8d', label: 'O(8)', coord: '4-fold' }
    ]
  },
  cubic: {
    id: 'cubic',
    name: 'Cubic Fluorite Zirconia',
    formula: 'c-ZrO₂',
    spaceGroup: 'Fm3̄m',
    spaceGroupNumber: 225,
    latexSpaceGroup: 'Fm\\bar{3}m',
    system: 'Cubic (Fluorite prototype)',
    stability: '2377 – 2950 K (Stabilized by YSZ dopants)',
    a: 5.080,
    b: 5.080,
    c: 5.080,
    alpha: 90,
    beta: 90,
    gamma: 90,
    volume: 131.10,
    volPerFU: 32.78,
    density: 6.13,
    bulkModulus: 236.41,
    coordinationZr: '8-fold regular cube (@ 2.22 Å)',
    coordinationO: '4-fold regular tetrahedral',
    brokenBondDistance: 'None (perfect fluorite)',
    description: 'Adopts the CaF₂ fluorite structure with Zr cations on FCC sites and O anions occupying all 8 tetrahedral interstices. Lowest specific volume and highest packing density among ambient-pressure phases.',
    cations: [
      { u: 0.0, v: 0.0, w: 0.0, wyckoff: '4a', label: 'Zr(1)' },
      { u: 0.5, v: 0.5, w: 0.0, wyckoff: '4a', label: 'Zr(2)' },
      { u: 0.5, v: 0.0, w: 0.5, wyckoff: '4a', label: 'Zr(3)' },
      { u: 0.0, v: 0.5, w: 0.5, wyckoff: '4a', label: 'Zr(4)' }
    ],
    anions: [
      { u: 0.25, v: 0.25, w: 0.25, wyckoff: '8c', label: 'O(1)', coord: '4-fold' },
      { u: 0.75, v: 0.25, w: 0.25, wyckoff: '8c', label: 'O(2)', coord: '4-fold' },
      { u: 0.25, v: 0.75, w: 0.25, wyckoff: '8c', label: 'O(3)', coord: '4-fold' },
      { u: 0.25, v: 0.25, w: 0.75, wyckoff: '8c', label: 'O(4)', coord: '4-fold' },
      { u: 0.75, v: 0.75, w: 0.25, wyckoff: '8c', label: 'O(5)', coord: '4-fold' },
      { u: 0.75, v: 0.25, w: 0.75, wyckoff: '8c', label: 'O(6)', coord: '4-fold' },
      { u: 0.25, v: 0.75, w: 0.75, wyckoff: '8c', label: 'O(7)', coord: '4-fold' },
      { u: 0.75, v: 0.75, w: 0.75, wyckoff: '8c', label: 'O(8)', coord: '4-fold' }
    ]
  },
  cotunnite: {
    id: 'cotunnite',
    name: 'Cotunnite Orthorhombic (OII)',
    formula: 'o-ZrO₂',
    spaceGroup: 'Pnma',
    spaceGroupNumber: 62,
    latexSpaceGroup: 'Pnma',
    system: 'Orthorhombic (PbCl₂ prototype)',
    stability: '> 15 GPa (Ultra-High Hydrostatic Pressure)',
    a: 5.593,
    b: 6.484,
    c: 3.333,
    alpha: 90,
    beta: 90,
    gamma: 90,
    volume: 120.87,
    volPerFU: 30.22,
    density: 6.72,
    bulkModulus: 260.00,
    coordinationZr: '9-fold (tricapped trigonal prism)',
    coordinationO: '4-fold (O1) & 5-fold (O2)',
    brokenBondDistance: 'None (ultra-dense)',
    description: 'High-pressure post-fluorite phase isostructural with cotunnite (PbCl₂). Extreme compression forces Zr into 9-fold oxygen coordination, achieving 14% higher density than baddeleyite.',
    cations: [
      { u: 0.256, v: 0.110, w: 0.250, wyckoff: '4c', label: 'Zr(1)' },
      { u: 0.244, v: 0.610, w: 0.750, wyckoff: '4c', label: 'Zr(2)' },
      { u: 0.744, v: 0.890, w: 0.750, wyckoff: '4c', label: 'Zr(3)' },
      { u: 0.756, v: 0.390, w: 0.250, wyckoff: '4c', label: 'Zr(4)' }
    ],
    anions: [
      { u: 0.356, v: 0.422, w: 0.250, wyckoff: '4c', label: 'O1(1)', coord: '4-fold' },
      { u: 0.144, v: 0.922, w: 0.750, wyckoff: '4c', label: 'O1(2)', coord: '4-fold' },
      { u: 0.644, v: 0.578, w: 0.750, wyckoff: '4c', label: 'O1(3)', coord: '4-fold' },
      { u: 0.856, v: 0.078, w: 0.250, wyckoff: '4c', label: 'O1(4)', coord: '4-fold' },
      { u: 0.022, v: 0.331, w: 0.750, wyckoff: '4c', label: 'O2(1)', coord: '5-fold' },
      { u: 0.478, v: 0.831, w: 0.250, wyckoff: '4c', label: 'O2(2)', coord: '5-fold' },
      { u: 0.978, v: 0.669, w: 0.250, wyckoff: '4c', label: 'O2(3)', coord: '5-fold' },
      { u: 0.522, v: 0.169, w: 0.750, wyckoff: '4c', label: 'O2(4)', coord: '5-fold' }
    ]
  }
};

export const sublatticeData = {
  oxygen: [
    {
      id: 'te',
      name: 'Te',
      formula: 'Te_O^{\\bullet\\bullet}',
      fullName: 'Tellurium',
      sublattice: 'Oxygen',
      siteType: 'O site',
      charge: '+2',
      volCorrected: 35.98,
      volUncorrected: 2.74,
      stress: '+0.84 GPa',
      stressVal: 0.84,
      strain: 0.00,
      radius: 0.55,
      color: 0xe07a5f,
      sitePos: { x: 0, y: 1.0, z: 1.4 },
      explainer: 'Tellurium (Te) initial state: occupying oxygen vacancies (Te_O••). Under Goyal charge correction, ΔV = +35.98 Å³ (stress: +0.84 GPa). Reference uncorrected Appendix C volume is 2.74 Å³.'
    },
    {
      id: 'i',
      name: 'I',
      formula: 'I_O^\\bullet',
      fullName: 'Iodine',
      sublattice: 'Oxygen',
      siteType: 'O site',
      charge: '+1',
      volCorrected: 46.94,
      volUncorrected: 29.90,
      stress: '+3.25 GPa',
      stressVal: 3.25,
      strain: 0.15,
      radius: 0.82,
      color: 0x8ecae6,
      sitePos: { x: 0, y: 1.0, z: 1.4 },
      explainer: 'Te decays to Iodine (I_O•): on the Oxygen sublattice, defect volume surges to +46.94 Å³ (+10.96 Å³ jump!) with stress jumping to +3.25 GPa (Δσ = +2.41 GPa). Reference uncorrected: 29.90 Å³.'
    },
    {
      id: 'xe',
      name: 'Xe',
      formula: 'Xe_O^{\\bullet\\bullet}',
      fullName: 'Xenon',
      sublattice: 'Oxygen',
      siteType: 'O site',
      charge: '+2',
      volCorrected: 42.26,
      volUncorrected: 9.02,
      stress: '+0.88 GPa',
      stressVal: 0.88,
      strain: 0.42,
      radius: 1.25,
      color: 0x4895ef,
      sitePos: { x: 0, y: 1.0, z: 1.4 },
      explainer: 'Iodine decays to Xenon on Oxygen site (Xe_O••): closed-shell electron cloud yields +42.26 Å³ defect volume and +0.88 GPa stress. (Note: on O-site, Xe experiences thermodynamic instability).'
    },
    {
      id: 'cs',
      name: 'Cs',
      formula: 'Cs_O^{\\bullet\\bullet}',
      fullName: 'Cesium',
      sublattice: 'Oxygen',
      siteType: 'O site',
      charge: '+2',
      volCorrected: 37.61,
      volUncorrected: 4.38,
      stress: '+1.50 GPa',
      stressVal: 1.50,
      strain: 0.33,
      radius: 1.10,
      color: 0x06d6a0,
      sitePos: { x: 0, y: 1.0, z: 1.4 },
      explainer: 'Xenon decays to Cesium (Cs_O••): relaxation volume contracts to +37.61 Å³ with +1.50 GPa stress due to directional orbital anisotropy along the stiff a and b axes.'
    }
  ],
  zirconium: [
    {
      id: 'te',
      name: 'Te',
      formula: 'Te_{Zr}^{\\prime\\prime\\prime}',
      fullName: 'Tellurium',
      sublattice: 'Zirconium',
      siteType: 'Zr site',
      charge: '-3',
      volCorrected: 21.12,
      volUncorrected: 59.93,
      stress: '+10.08 GPa',
      stressVal: 10.08,
      strain: 0.00,
      radius: 0.55,
      color: 0xe07a5f,
      sitePos: { x: 0, y: 0, z: 2.8 },
      explainer: "Tellurium on Zirconium site (Te_Zr'''): deep acceptor defect in 8-fold oxygen cage, baseline tensile stress of 10.08 GPa. Goyal corrected volume: 21.12 Å³; App. C: 59.93 Å³."
    },
    {
      id: 'i',
      name: 'I',
      formula: 'I_{Zr}^{\\prime\\prime\\prime}',
      fullName: 'Iodine',
      sublattice: 'Zirconium',
      siteType: 'Zr site',
      charge: '-3',
      volCorrected: 27.15,
      volUncorrected: 87.07,
      stress: '+11.76 GPa',
      stressVal: 11.76,
      strain: 0.15,
      radius: 0.82,
      color: 0x8ecae6,
      sitePos: { x: 0, y: 0, z: 2.8 },
      explainer: "Iodine on Zirconium site (I_Zr'''): defect volume expands to 27.15 Å³ (+6.03 Å³), pushing supercell stress to 11.76 GPa. Reference uncorrected: 87.07 Å³."
    },
    {
      id: 'xe',
      name: 'Xe',
      formula: 'Xe_{Zr}^{\\prime\\prime\\prime\\prime}',
      fullName: 'Xenon',
      sublattice: 'Zirconium',
      siteType: 'Zr site',
      charge: '-4',
      volCorrected: 32.48,
      volUncorrected: 115.50,
      stress: '+13.53 GPa',
      stressVal: 13.53,
      strain: 0.42,
      radius: 1.25,
      color: 0x4895ef,
      sitePos: { x: 0, y: 0, z: 2.8 },
      explainer: "Xenon on Zirconium site (Xe_Zr''''): peak defect volume of 32.48 Å³ and peak thesis stress of 13.53 GPa! In App. C, uncorrected volume was 115.50 Å³ (+83.02 Å³ jellium artifact)."
    },
    {
      id: 'cs',
      name: 'Cs',
      formula: 'Cs_{Zr}^{\\prime\\prime\\prime}',
      fullName: 'Cesium',
      sublattice: 'Zirconium',
      siteType: 'Zr site',
      charge: '-3',
      volCorrected: 30.44,
      volUncorrected: 90.37,
      stress: '+10.60 GPa',
      stressVal: 10.60,
      strain: 0.33,
      radius: 1.10,
      color: 0x06d6a0,
      sitePos: { x: 0, y: 0, z: 2.8 },
      explainer: "Cesium on Zirconium site (Cs_Zr'''): volume relaxes to 30.44 Å³ with 10.60 GPa residual stress. Reference uncorrected: 90.37 Å³."
    }
  ],
  hybrid: [
    {
      id: 'te',
      name: 'Te',
      formula: 'Te_O^{\\bullet\\bullet}',
      fullName: 'Tellurium',
      sublattice: 'Oxygen',
      siteType: 'O site',
      charge: '+2',
      volCorrected: 35.98,
      volUncorrected: 2.74,
      stress: '+0.84 GPa',
      stressVal: 0.84,
      strain: 0.00,
      radius: 0.55,
      color: 0xe07a5f,
      sitePos: { x: 0, y: 1.0, z: 1.4 },
      explainer: 'Tellurium (Te) initial state: occupying oxygen vacancies on O site (2.74 Å³ uncorrected / 35.98 Å³ Goyal). Outward strain: 0.00%.'
    },
    {
      id: 'i',
      name: 'I',
      formula: 'I_O^\\bullet',
      fullName: 'Iodine',
      sublattice: 'Oxygen',
      siteType: 'O site',
      charge: '+1',
      volCorrected: 46.94,
      volUncorrected: 29.90,
      stress: '+3.25 GPa',
      stressVal: 3.25,
      strain: 0.15,
      radius: 0.82,
      color: 0x8ecae6,
      sitePos: { x: 0, y: 1.0, z: 1.4 },
      explainer: 'Te decays to Iodine (I): remains on Oxygen site. Defect volume surges to 29.90 Å³ (uncorrected) / 46.94 Å³ (Goyal), increasing lattice strain to 15.00% (+3.25 GPa stress).'
    },
    {
      id: 'xe',
      name: 'Xe',
      formula: 'Xe_{Zr}^{\\prime\\prime\\prime\\prime}',
      fullName: 'Xenon',
      sublattice: 'Zirconium',
      siteType: 'Zr site',
      charge: '-4',
      volCorrected: 32.48,
      volUncorrected: 115.50,
      stress: '+13.53 GPa',
      stressVal: 13.53,
      strain: 0.42,
      radius: 1.25,
      color: 0x4895ef,
      sitePos: { x: 0, y: 0, z: 2.8 },
      explainer: 'Iodine decays to Xenon (Xe): giant inert gas migrates to Zirconium site (Zr site), creating peak expansion of 115.50 Å³ (uncorrected) / 32.48 Å³ (Goyal) with 42.00% peak strain and 13.53 GPa peak stress.'
    },
    {
      id: 'cs',
      name: 'Cs',
      formula: 'Cs_{Zr}^{\\prime\\prime\\prime}',
      fullName: 'Cesium',
      sublattice: 'Zirconium',
      siteType: 'Zr site',
      charge: '-3',
      volCorrected: 30.44,
      volUncorrected: 90.37,
      stress: '+10.60 GPa',
      stressVal: 10.60,
      strain: 0.33,
      radius: 1.10,
      color: 0x06d6a0,
      sitePos: { x: 0, y: 0, z: 2.8 },
      explainer: 'Xenon decays to Cesium (Cs): stable on Zr site with relaxation volume of 90.37 Å³ (uncorrected) / 30.44 Å³ (Goyal), relaxing strain to 33.00% (10.60 GPa stress).'
    }
  ]
};

const animationState = {
  currentRadius: 0.55,
  targetRadius: 0.55,
  currentStrain: 0.0,
  targetStrain: 0.0,
  currentColor: null,
  targetColor: null,
  currentPos: null,
  targetPos: null
};

function ensureAnimationVectors() {
  if (typeof window.THREE === 'undefined') return;
  if (!animationState.currentColor) animationState.currentColor = new window.THREE.Color(0xe07a5f);
  if (!animationState.targetColor) animationState.targetColor = new window.THREE.Color(0xe07a5f);
  if (!animationState.currentPos) animationState.currentPos = new window.THREE.Vector3(0, 1.0, 1.4);
  if (!animationState.targetPos) animationState.targetPos = new window.THREE.Vector3(0, 1.0, 1.4);
}

function createUnitCellWireframe(a, b, c, betaDeg = 90, color = 0x94a3b8) {
  const THREE = window.THREE;
  const betaRad = (betaDeg * Math.PI) / 180;
  const va = new THREE.Vector3(a, 0, 0);
  const vb = new THREE.Vector3(0, b, 0);
  const vc = new THREE.Vector3(c * Math.cos(betaRad), 0, c * Math.sin(betaRad));
  const center = new THREE.Vector3().add(va).add(vb).add(vc).multiplyScalar(0.5);

  const corners = [];
  for (let i = 0; i < 8; i++) {
    const u = i & 1 ? 1 : 0;
    const v = i & 2 ? 1 : 0;
    const w = i & 4 ? 1 : 0;
    const pt = new THREE.Vector3()
      .addScaledVector(va, u)
      .addScaledVector(vb, v)
      .addScaledVector(vc, w)
      .sub(center);
    corners.push(pt);
  }

  const edgeIndices = [
    [0, 1], [2, 3], [4, 5], [6, 7],
    [0, 2], [1, 3], [4, 6], [5, 7],
    [0, 4], [1, 5], [2, 6], [3, 7]
  ];

  const points = [];
  edgeIndices.forEach(([i, j]) => {
    points.push(corners[i], corners[j]);
  });

  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 });
  return new THREE.LineSegments(geo, mat);
}

export function getTargetHostSphere(isZrSite) {
  const spheres = isZrSite ? zrCationSpheres : oAnionSpheres;
  if (!spheres || spheres.length === 0) return null;

  const designatedIndices = {
    tetragonal: { zr: 1, o: 6 },
    monoclinic: { zr: 1, o: 4 },
    cubic: { zr: 1, o: 0 },
    cotunnite: { zr: 1, o: 0 }
  };

  const polyConfig = designatedIndices[state.currentPolymorphId];
  if (polyConfig) {
    const idx = isZrSite ? polyConfig.zr : polyConfig.o;
    if (idx !== undefined && spheres[idx]) {
      return spheres[idx];
    }
  }

  let closest = spheres[0];
  let minD2 = closest.basePos.lengthSq();
  for (let i = 1; i < spheres.length; i++) {
    const d2 = spheres[i].basePos.lengthSq();
    if (d2 < minD2) {
      minD2 = d2;
      closest = spheres[i];
    }
  }
  return closest;
}

export function updateHostAtomOcclusion(sitePos, isZrSiteOverride) {
  let isZrSite = false;
  if (typeof isZrSiteOverride === 'boolean') {
    isZrSite = isZrSiteOverride;
  } else if (sitePos && typeof sitePos.sublattice === 'string') {
    isZrSite = sitePos.sublattice === 'Zirconium';
  } else {
    const currentSubList = sublatticeData[state.activeSublattice] || sublatticeData.hybrid;
    const item = currentSubList[state.transmutationStep] || currentSubList[0];
    isZrSite = Boolean(item && item.sublattice === 'Zirconium');
  }

  zrCationSpheres.forEach((cat) => {
    if (cat.mesh) cat.mesh.visible = true;
  });
  oAnionSpheres.forEach((ani) => {
    if (ani.mesh) ani.mesh.visible = true;
  });

  const targetSphere = getTargetHostSphere(isZrSite);
  if (targetSphere && targetSphere.mesh) {
    targetSphere.mesh.visible = false;
  }

  return targetSphere;
}

export function updateStrainVectorArrows(dopantPos, stressMagnitude, isZrSite) {
  if (!vectorArrowGroup || typeof window.THREE === 'undefined') return;
  const THREE = window.THREE;

  while (vectorArrowGroup.children.length > 0) {
    const child = vectorArrowGroup.children[0];
    vectorArrowGroup.remove(child);
    if (child.geometry) child.geometry.dispose();
    if (child.material) child.material.dispose();
  }

  vectorArrowGroup.visible = showStressVectors;

  let arrowColor = 0x38bdf8;
  if (stressMagnitude > 11.0) arrowColor = 0xef4444;
  else if (stressMagnitude > 5.0) arrowColor = 0xf97316;
  else if (stressMagnitude > 1.0) arrowColor = 0xf59e0b;

  const lineMat = new THREE.LineBasicMaterial({ color: arrowColor, transparent: true, opacity: 0.85 });
  const coneMat = new THREE.MeshStandardMaterial({ color: arrowColor, roughness: 0.3, metalness: 0.2 });
  const coneGeo = new THREE.ConeGeometry(0.10, 0.30, 12);

  const candidates = isZrSite ? oAnionSpheres : zrCationSpheres;
  const targets = [];
  candidates.forEach((atom) => {
    if (atom.mesh && atom.mesh.visible) {
      const dist = dopantPos.distanceTo(atom.basePos);
      targets.push({ pos: atom.basePos.clone(), dist });
    }
  });

  targets.sort((a, b) => a.dist - b.dist);

  let activeTargets = targets.filter((t) => t.dist < 4.2);
  const maxTargets = isZrSite ? 8 : 4;
  if (activeTargets.length === 0) {
    activeTargets = targets.slice(0, Math.min(maxTargets, targets.length));
  } else {
    activeTargets = activeTargets.slice(0, maxTargets);
  }

  activeTargets.forEach((t) => {
    const lineGeo = new THREE.BufferGeometry().setFromPoints([dopantPos.clone(), t.pos]);
    const line = new THREE.Line(lineGeo, lineMat);
    vectorArrowGroup.add(line);

    const dir = new THREE.Vector3().subVectors(t.pos, dopantPos).normalize();
    const coneMesh = new THREE.Mesh(coneGeo, coneMat);
    coneMesh.position.copy(t.pos);
    coneMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    vectorArrowGroup.add(coneMesh);
  });
}

function rebuildPolymorphLattice(phaseData) {
  if (!latticeGroup || typeof window.THREE === 'undefined') return;
  const THREE = window.THREE;
  ensureAnimationVectors();

  if (borderLine) {
    latticeGroup.remove(borderLine);
    if (borderLine.geometry) borderLine.geometry.dispose();
    if (borderLine.material) borderLine.material.dispose();
    borderLine = null;
  }

  zrCationSpheres.forEach((s) => {
    if (s.mesh) {
      latticeGroup.remove(s.mesh);
      if (s.mesh.geometry) s.mesh.geometry.dispose();
      if (s.mesh.material) s.mesh.material.dispose();
    }
  });
  zrCationSpheres = [];

  oAnionSpheres.forEach((s) => {
    if (s.mesh) {
      latticeGroup.remove(s.mesh);
      if (s.mesh.geometry) s.mesh.geometry.dispose();
      if (s.mesh.material) s.mesh.material.dispose();
    }
  });
  oAnionSpheres = [];

  if (bondGroup) {
    while (bondGroup.children.length > 0) {
      const b = bondGroup.children[0];
      bondGroup.remove(b);
      if (b.geometry) b.geometry.dispose();
      if (b.material) b.material.dispose();
    }
  }

  const isDark = document.documentElement.classList.contains('dark');
  const wireColor = isDark ? 0x334155 : 0x94a3b8;
  borderLine = createUnitCellWireframe(phaseData.a, phaseData.b, phaseData.c, phaseData.beta || 90, wireColor);
  latticeGroup.add(borderLine);

  const betaRad = ((phaseData.beta || 90) * Math.PI) / 180;
  const va = new THREE.Vector3(phaseData.a, 0, 0);
  const vb = new THREE.Vector3(0, phaseData.b, 0);
  const vc = new THREE.Vector3(phaseData.c * Math.cos(betaRad), 0, phaseData.c * Math.sin(betaRad));
  const center = new THREE.Vector3().add(va).add(vb).add(vc).multiplyScalar(0.5);

  const toCartesian = (u, v, w) => new THREE.Vector3()
    .addScaledVector(va, u)
    .addScaledVector(vb, v)
    .addScaledVector(vc, w)
    .sub(center);

  const zrGeometry = new THREE.SphereGeometry(0.35, 32, 32);
  const zrMaterial = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.2, metalness: 0.8 });

  phaseData.cations.forEach((cat) => {
    const mesh = new THREE.Mesh(zrGeometry, zrMaterial.clone());
    const pos = toCartesian(cat.u, cat.v, cat.w);
    mesh.position.copy(pos);
    mesh.userData = {
      type: 'cation',
      element: 'Zr',
      species: 'Zr⁴⁺',
      phase: phaseData.name,
      spaceGroup: phaseData.spaceGroup,
      wyckoff: cat.wyckoff,
      label: cat.label || 'Zr',
      u: cat.u,
      v: cat.v,
      w: cat.w,
      coord: phaseData.coordinationZr
    };
    latticeGroup.add(mesh);
    zrCationSpheres.push({ mesh, basePos: pos, data: mesh.userData });
  });

  const oGeometry = new THREE.SphereGeometry(0.25, 32, 32);
  const oMaterial = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });

  phaseData.anions.forEach((ani) => {
    const mesh = new THREE.Mesh(oGeometry, oMaterial.clone());
    const pos = toCartesian(ani.u, ani.v, ani.w);
    mesh.position.copy(pos);
    mesh.userData = {
      type: 'anion',
      element: 'O',
      species: 'O²⁻',
      phase: phaseData.name,
      spaceGroup: phaseData.spaceGroup,
      wyckoff: ani.wyckoff,
      label: ani.label || 'O',
      u: ani.u,
      v: ani.v,
      w: ani.w,
      coord: ani.coord || phaseData.coordinationO
    };
    latticeGroup.add(mesh);
    oAnionSpheres.push({ mesh, basePos: pos, data: mesh.userData });
  });

  if (!bondGroup) {
    bondGroup = new THREE.Group();
    latticeGroup.add(bondGroup);
  }
  const bondMat = new THREE.LineBasicMaterial({ color: isDark ? 0x475569 : 0x94a3b8, transparent: true, opacity: 0.35 });
  const maxBondCutoff = 2.50;
  zrCationSpheres.forEach((cat) => {
    oAnionSpheres.forEach((ani) => {
      const dist = cat.basePos.distanceTo(ani.basePos);
      if (dist <= maxBondCutoff) {
        const lineGeo = new THREE.BufferGeometry().setFromPoints([cat.basePos.clone(), ani.basePos.clone()]);
        const bondLine = new THREE.Line(lineGeo, bondMat);
        bondGroup.add(bondLine);
      }
    });
  });

  const currentSubList = sublatticeData[state.activeSublattice] || sublatticeData.hybrid;
  const activeDefectData = currentSubList[state.transmutationStep] || currentSubList[0];
  const isZrSite = activeDefectData.sublattice === 'Zirconium';
  const targetSphere = updateHostAtomOcclusion(null, isZrSite);
  if (targetSphere) {
    animationState.targetPos.copy(targetSphere.basePos);
    animationState.currentPos.copy(targetSphere.basePos);
    if (centralDopantAtom) {
      centralDopantAtom.position.copy(targetSphere.basePos);
    }
    updateStrainVectorArrows(targetSphere.basePos, activeDefectData.stressVal, isZrSite);
  }
}

function showAtomTooltip(data) {
  if (!atomTooltipEl || !data) return;
  const isZr = data.element === 'Zr';
  const isDopant = data.type === 'dopant';
  const colorBadge = isDopant
    ? 'bg-nuclear-950 text-nuclear-300 border-nuclear-700'
    : (isZr ? 'bg-slate-700 text-slate-200 border-slate-600' : 'bg-red-950 text-red-300 border-red-800');

  let extraHtml = '';
  if (isDopant) {
    extraHtml = `
      <div class="flex justify-between gap-4"><span class="text-slate-400">Goyal Volume:</span> <span class="text-nuclear-400 font-bold">+${data.volCorrected || 'N/A'} Å³</span></div>
      <div class="flex justify-between gap-4"><span class="text-slate-400">Stress Tensor:</span> <span class="text-slate-200 font-semibold">${data.stress || 'N/A'}</span></div>
      <div class="flex justify-between gap-4"><span class="text-slate-400">Sublattice Site:</span> <span class="text-orange-400 font-medium">${data.siteType || 'N/A'}</span></div>
      <div class="flex justify-between gap-4"><span class="text-slate-400">Uncorr (App. C):</span> <span class="text-slate-400 font-mono">${data.volUncorrected || 'N/A'} Å³</span></div>
    `;
  } else {
    extraHtml = `
      <div class="flex justify-between gap-4"><span class="text-slate-400">Coordination:</span> <span class="text-white font-medium">${data.coord || 'N/A'}</span></div>
      <div class="flex justify-between gap-4"><span class="text-slate-400">Fractional:</span> <span class="font-mono text-slate-300">(${typeof data.u === 'number' ? data.u.toFixed(3) : '0'}, ${typeof data.v === 'number' ? data.v.toFixed(3) : '0'}, ${typeof data.w === 'number' ? data.w.toFixed(3) : '0'})</span></div>
      <div class="flex justify-between gap-4"><span class="text-slate-400">Phase:</span> <span class="text-zirconia-400 font-medium">${data.phase || 'ZrO₂'}</span></div>
    `;
  }

  atomTooltipEl.innerHTML = `
    <div class="flex items-center justify-between border-b border-slate-700/60 pb-1.5 gap-3">
      <div class="flex items-center space-x-1.5 font-bold">
        <span class="px-1.5 py-0.5 rounded text-[10px] border ${colorBadge}">${data.species || data.element || 'Atom'}</span>
        <span class="text-white">${data.label || data.element || 'Atom'}</span>
      </div>
      <span class="text-[10px] text-slate-400 font-mono">${data.wyckoff ? data.wyckoff + ' site' : ''}</span>
    </div>
    <div class="text-[11px] space-y-1 pt-0.5">${extraHtml}</div>
  `;
  atomTooltipEl.classList.remove('hidden');
}

function initAtomRaycaster() {
  if (typeof window.THREE === 'undefined') return;
  raycaster = new window.THREE.Raycaster();
  mouse = new window.THREE.Vector2(-999, -999);

  atomTooltipEl = document.getElementById('atom-3d-tooltip');
  if (!atomTooltipEl) {
    atomTooltipEl = document.createElement('div');
    atomTooltipEl.id = 'atom-3d-tooltip';
    atomTooltipEl.className = 'fixed z-50 pointer-events-none hidden bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-xl p-3 shadow-2xl text-xs space-y-1.5 transition-opacity duration-150 text-slate-200';
    document.body.appendChild(atomTooltipEl);
  }

  const dom = latticeRenderer ? latticeRenderer.domElement : null;
  if (!dom) return;

  dom.addEventListener('pointermove', (e) => {
    const rect = dom.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    if (atomTooltipEl && !atomTooltipEl.classList.contains('hidden')) {
      const tipX = Math.min(window.innerWidth - 250, e.clientX + 14);
      const tipY = Math.min(window.innerHeight - 190, e.clientY + 14);
      atomTooltipEl.style.left = `${tipX}px`;
      atomTooltipEl.style.top = `${tipY}px`;
    }
  });

  dom.addEventListener('pointerleave', () => {
    mouse.x = -999;
    mouse.y = -999;
    if (hoveredAtomMesh?.material?.emissive) {
      hoveredAtomMesh.material.emissive.setHex(0x000000);
    }
    hoveredAtomMesh = null;
    if (atomTooltipEl) atomTooltipEl.classList.add('hidden');
  });
}

function checkAtomRaycast() {
  if (!raycaster || !latticeCamera || !latticeGroup || !mouse || mouse.x === -999) return;
  raycaster.setFromCamera(mouse, latticeCamera);

  const candidateMeshes = [];
  zrCationSpheres.forEach((s) => { if (s.mesh && s.mesh.visible) candidateMeshes.push(s.mesh); });
  oAnionSpheres.forEach((s) => { if (s.mesh && s.mesh.visible) candidateMeshes.push(s.mesh); });
  if (centralDopantAtom && centralDopantAtom.visible) candidateMeshes.push(centralDopantAtom);

  const intersects = raycaster.intersectObjects(candidateMeshes, false);

  if (intersects.length > 0) {
    const hit = intersects[0].object;
    if (hoveredAtomMesh !== hit) {
      if (hoveredAtomMesh?.material?.emissive) {
        hoveredAtomMesh.material.emissive.setHex(0x000000);
      }
      hoveredAtomMesh = hit;
      if (hoveredAtomMesh?.material?.emissive) {
        hoveredAtomMesh.material.emissive.setHex(0x0ea5e9);
        hoveredAtomMesh.material.emissiveIntensity = 0.6;
      }
      showAtomTooltip(hoveredAtomMesh.userData);
    }
  } else if (hoveredAtomMesh) {
    if (hoveredAtomMesh?.material?.emissive) {
      hoveredAtomMesh.material.emissive.setHex(0x000000);
    }
    hoveredAtomMesh = null;
    if (atomTooltipEl) atomTooltipEl.classList.add('hidden');
  }
}

function hideOrbitHint() {
  const hint = document.getElementById('lattice-orbit-hint');
  if (hint) {
    hint.classList.add('opacity-0', 'pointer-events-none');
  }
}

export function init3DLattice(containerId = 'lattice-3d-container') {
  const container = document.getElementById(containerId);
  if (!container || typeof window.THREE === 'undefined') return;
  const THREE = window.THREE;
  ensureAnimationVectors();

  const existingCanvas = container.querySelector('canvas');
  if (existingCanvas) existingCanvas.remove();

  const width = container.clientWidth > 0 ? container.clientWidth : 650;
  const height = container.clientHeight > 0 ? container.clientHeight : 384;

  const isDark = document.documentElement.classList.contains('dark');
  const bgColor = isDark ? 0x050914 : 0xf8fafc;

  latticeScene = new THREE.Scene();
  latticeScene.background = new THREE.Color(bgColor);

  latticeCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  latticeCamera.position.set(0, 5, 10);
  latticeCamera.lookAt(0, 0, 0);

  latticeRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  latticeRenderer.setSize(width, height);
  latticeRenderer.setPixelRatio(window.devicePixelRatio || 1);
  latticeRenderer.domElement.style.width = '100%';
  latticeRenderer.domElement.style.height = '100%';
  latticeRenderer.domElement.style.display = 'block';
  latticeRenderer.domElement.style.cursor = 'grab';
  latticeRenderer.domElement.style.touchAction = 'none';
  container.appendChild(latticeRenderer.domElement);

  const dom = latticeRenderer.domElement;
  let isPointerDown = false;
  let isRightClick = false;

  dom.addEventListener('pointerdown', (e) => {
    isDragging = true;
    isPointerDown = true;
    isRightClick = e.button === 2;
    previousMousePosition = { x: e.clientX, y: e.clientY };
    dom.style.cursor = isRightClick ? 'move' : 'grabbing';
    hideOrbitHint();
  });

  window.addEventListener('pointermove', (e) => {
    if (!isPointerDown) return;
    const deltaX = e.clientX - previousMousePosition.x;
    const deltaY = e.clientY - previousMousePosition.y;
    previousMousePosition = { x: e.clientX, y: e.clientY };

    if (isRightClick) {
      if (latticeGroup) {
        latticeGroup.position.x += deltaX * 0.01;
        latticeGroup.position.y -= deltaY * 0.01;
      }
    } else {
      targetRotationY += deltaX * 0.008;
      targetRotationX += deltaY * 0.008;
      targetRotationX = Math.max(-1.45, Math.min(1.45, targetRotationX));
      if (isNaN(targetRotationX) || !isFinite(targetRotationX)) targetRotationX = 0.2;
      if (isNaN(targetRotationY) || !isFinite(targetRotationY)) targetRotationY = 0.0;
    }
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
    isPointerDown = false;
    if (dom) dom.style.cursor = 'grab';
  });

  dom.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY > 0 ? 1.08 : 0.92;
    cameraDistance = Math.max(minCameraDistance, Math.min(maxCameraDistance, cameraDistance * zoomFactor));
    hideOrbitHint();
  }, { passive: false });

  dom.addEventListener('contextmenu', (e) => e.preventDefault());

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.58);
  latticeScene.add(ambientLight);

  const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.85);
  dirLight1.position.set(6, 12, 8);
  latticeScene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0x0ea5e9, 0.42);
  dirLight2.position.set(-6, -6, -6);
  latticeScene.add(dirLight2);

  latticeGroup = new THREE.Group();
  latticeGroup.rotation.x = targetRotationX;
  latticeScene.add(latticeGroup);

  vectorArrowGroup = new THREE.Group();
  latticeGroup.add(vectorArrowGroup);

  bondGroup = new THREE.Group();
  latticeGroup.add(bondGroup);

  const dopantGeometry = new THREE.SphereGeometry(1.0, 32, 32);
  const dopantMaterial = new THREE.MeshStandardMaterial({ color: 0xe07a5f, roughness: 0.3, metalness: 0.3 });
  centralDopantAtom = new THREE.Mesh(dopantGeometry, dopantMaterial);
  centralDopantAtom.position.copy(animationState.currentPos);
  latticeGroup.add(centralDopantAtom);

  rebuildPolymorphLattice(POLYMORPH_DATA[state.currentPolymorphId]);
  initAtomRaycaster();

  window.addEventListener('resize', onLatticeResize);
  if (window.ResizeObserver) {
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
          onLatticeResize();
        }
      }
    });
    resizeObserver.observe(container);
  }

  applyTransmutationStep(state.transmutationStep);
  resume3DLattice();
}

export function onLatticeResize() {
  const container = document.getElementById('lattice-3d-container');
  if (!container || !latticeRenderer || !latticeCamera) return;
  const width = container.clientWidth;
  const height = container.clientHeight;
  if (width === 0 || height === 0) return;

  latticeCamera.aspect = width / height;
  latticeCamera.updateProjectionMatrix();
  latticeRenderer.setSize(width, height);

  if (!isLatticeAnimating && latticeScene) {
    latticeRenderer.render(latticeScene, latticeCamera);
  }
}

export function pause3DLattice() {
  if (latticeAnimationFrameId) {
    cancelAnimationFrame(latticeAnimationFrameId);
    latticeAnimationFrameId = null;
  }
  isLatticeAnimating = false;
  stopDecayTour();
}

export function resume3DLattice() {
  if (!isLatticeAnimating && latticeRenderer) {
    isLatticeAnimating = true;
    animate3DLattice();
  }
}

export function setLatticeTheme(isDark) {
  if (!latticeScene || typeof window.THREE === 'undefined') return;
  const bgColor = isDark ? 0x050914 : 0xf8fafc;
  latticeScene.background = new window.THREE.Color(bgColor);
  if (borderLine) {
    borderLine.material.color.setHex(isDark ? 0x334155 : 0x94a3b8);
  }
  if (!isLatticeAnimating && latticeRenderer && latticeCamera) {
    latticeRenderer.render(latticeScene, latticeCamera);
  }
}

function animate3DLattice() {
  if (!isLatticeAnimating) return;
  latticeAnimationFrameId = requestAnimationFrame(animate3DLattice);

  if (latticeGroup) {
    if (!isDragging && isAutoRotating) {
      targetRotationY += 0.003;
    }
    latticeGroup.rotation.y += (targetRotationY - latticeGroup.rotation.y) * 0.1;
    latticeGroup.rotation.x += (targetRotationX - latticeGroup.rotation.x) * 0.1;
  }

  if (latticeCamera) {
    const targetZ = cameraDistance;
    const targetY = cameraDistance * 0.5;
    latticeCamera.position.z += (targetZ - latticeCamera.position.z) * 0.1;
    latticeCamera.position.y += (targetY - latticeCamera.position.y) * 0.1;
  }

  animationState.currentRadius += (animationState.targetRadius - animationState.currentRadius) * 0.08;
  animationState.currentStrain += (animationState.targetStrain - animationState.currentStrain) * 0.08;
  if (animationState.currentColor && animationState.targetColor) {
    animationState.currentColor.lerp(animationState.targetColor, 0.08);
  }
  if (animationState.currentPos && animationState.targetPos) {
    animationState.currentPos.lerp(animationState.targetPos, 0.08);
  }

  if (centralDopantAtom) {
    if (animationState.currentPos) centralDopantAtom.position.copy(animationState.currentPos);
    centralDopantAtom.scale.setScalar(animationState.currentRadius);
    if (animationState.currentColor) centralDopantAtom.material.color.copy(animationState.currentColor);
  }

  oAnionSpheres.forEach((anion) => {
    const factor = 1.0 + animationState.currentStrain * 0.8;
    anion.mesh.position.set(
      anion.basePos.x * factor,
      anion.basePos.y * factor,
      anion.basePos.z * factor
    );
  });

  zrCationSpheres.forEach((cation) => {
    const factor = 1.0 + animationState.currentStrain * 0.3;
    cation.mesh.position.set(
      cation.basePos.x * factor,
      cation.basePos.y * factor,
      cation.basePos.z * factor
    );
  });

  checkAtomRaycast();

  if (latticeRenderer && latticeScene && latticeCamera) {
    latticeRenderer.render(latticeScene, latticeCamera);
  }
}

export function setPolymorph(phaseId) {
  if (!phaseId || typeof phaseId !== 'string') return;
  const normalized = phaseId.toLowerCase().trim();
  const aliasMap = {
    m: 'monoclinic', mono: 'monoclinic', baddeleyite: 'monoclinic', 'm-zro2': 'monoclinic',
    t: 'tetragonal', tet: 'tetragonal', 't-zro2': 'tetragonal',
    c: 'cubic', cub: 'cubic', fluorite: 'cubic', 'c-zro2': 'cubic',
    o: 'cotunnite', ortho: 'cotunnite', cot: 'cotunnite', pnma: 'cotunnite', 'o-zro2': 'cotunnite', ortho2: 'cotunnite'
  };
  const targetId = aliasMap[normalized] || normalized;
  const phaseData = POLYMORPH_DATA[targetId];
  if (!phaseData) {
    console.warn(`Lattice3D.setPolymorph: Unknown phase "${phaseId}". Safely retaining current phase.`);
    return;
  }

  state.currentPolymorphId = targetId;
  rebuildPolymorphLattice(phaseData);

  document.querySelectorAll('[id^="pill-phase-"]').forEach((btn) => {
    btn.classList.remove('bg-zirconia-600', 'text-white', 'font-bold');
    btn.classList.add('text-slate-400', 'font-medium');
  });
  const activePill = document.getElementById(`pill-phase-${targetId}`);
  if (activePill) {
    activePill.classList.remove('text-slate-400', 'font-medium');
    activePill.classList.add('bg-zirconia-600', 'text-white', 'font-bold');
  }

  const headerTitle = document.getElementById('lattice-header-title');
  if (headerTitle) {
    headerTitle.innerText = `3D ${phaseData.name} Cell (${phaseData.spaceGroup})`;
  }

  applyTransmutationStep(state.transmutationStep);

  if (!isLatticeAnimating && latticeRenderer && latticeScene && latticeCamera) {
    latticeRenderer.render(latticeScene, latticeCamera);
  }
}

function updateElementCardsTelemetry() {
  const currentSubList = sublatticeData[state.activeSublattice] || sublatticeData.hybrid;
  currentSubList.forEach((item) => {
    const elSite = document.getElementById(`site-pref-${item.id}`);
    const elGoyal = document.getElementById(`vol-goyal-${item.id}`);
    const elUncorr = document.getElementById(`vol-uncorr-${item.id}`);
    const elStress = document.getElementById(`stress-val-${item.id}`);

    if (elSite) elSite.innerText = item.siteType;
    if (elGoyal) elGoyal.innerText = (item.volCorrected > 0 ? '+' : '') + item.volCorrected.toFixed(2) + ' Å³';
    if (elUncorr) elUncorr.innerText = item.volUncorrected.toFixed(2) + ' Å³';
    if (elStress) elStress.innerText = item.stress;

    const rowGoyal = document.getElementById(`row-corrected-${item.id}`);
    const rowUncorr = document.getElementById(`row-uncorrected-${item.id}`);
    if (rowGoyal && rowUncorr) {
      if (state.activeVolumeModel === 'corrected') {
        rowGoyal.classList.add('bg-nuclear-500/10', 'px-1', 'rounded');
        rowUncorr.classList.remove('bg-nuclear-500/10', 'px-1', 'rounded');
      } else {
        rowUncorr.classList.add('bg-nuclear-500/10', 'px-1', 'rounded');
        rowGoyal.classList.remove('bg-nuclear-500/10', 'px-1', 'rounded');
      }
    }
  });
}

export function applyTransmutationStep(stepIndex) {
  if (stepIndex !== undefined && stepIndex !== null) {
    const rawNum = Number(stepIndex);
    const safeStep = Number.isFinite(rawNum) ? Math.floor(rawNum) : 0;
    state.transmutationStep = ((safeStep % 4) + 4) % 4;
  } else {
    const safeStep = Number.isFinite(Number(state.transmutationStep)) ? Math.floor(Number(state.transmutationStep)) : 0;
    state.transmutationStep = ((safeStep % 4) + 4) % 4;
  }

  const currentSubList = sublatticeData[state.activeSublattice] || sublatticeData.hybrid;
  const data = currentSubList[state.transmutationStep] || currentSubList[0];

  document.querySelectorAll('.element-card').forEach((card) => {
    card.classList.add('opacity-60');
    card.classList.remove('scale-105', 'border-nuclear-500', 'shadow-nuclear-500/20');
  });
  const activeCard = document.getElementById(`element-${data.id}`);
  if (activeCard) {
    activeCard.classList.remove('opacity-60');
    activeCard.classList.add('scale-105', 'border-nuclear-500', 'shadow-nuclear-500/20');
  }

  const explainerEl = document.getElementById('transmutation-explainer');
  if (explainerEl) explainerEl.innerText = data.explainer;

  ensureAnimationVectors();
  animationState.targetRadius = data.radius;
  animationState.targetStrain = data.strain;
  if (typeof window.THREE !== 'undefined') {
    animationState.targetColor = new window.THREE.Color(data.color);
  }

  const strainEl = document.getElementById('lattice-strain-val');
  if (strainEl) strainEl.innerText = `${(data.strain * 100).toFixed(2)}%`;

  const legendColor = document.getElementById('legend-defect-color');
  const legendText = document.getElementById('legend-defect-text');
  if (legendColor && legendText) {
    legendColor.style.backgroundColor = '#' + data.color.toString(16).padStart(6, '0');
    legendText.innerText = `Dopant (${data.id.toUpperCase()})`;
  }

  const stepBtnText = document.getElementById('step-btn-text');
  if (stepBtnText) {
    stepBtnText.innerText = `Next Decay Step (${state.transmutationStep + 1}/4)`;
  }

  updateElementCardsTelemetry();

  const isZrSite = data.sublattice === 'Zirconium';
  const targetSphere = updateHostAtomOcclusion(null, isZrSite);
  if (targetSphere) {
    animationState.targetPos.copy(targetSphere.basePos);
    updateStrainVectorArrows(targetSphere.basePos, data.stressVal, isZrSite);
  } else if (animationState.currentPos) {
    updateStrainVectorArrows(animationState.currentPos, data.stressVal, isZrSite);
  }

  if (centralDopantAtom) {
    const activePhase = POLYMORPH_DATA[state.currentPolymorphId];
    centralDopantAtom.userData = {
      type: 'dopant',
      element: data.name,
      species: data.name + ' dopant',
      wyckoff: targetSphere?.data?.wyckoff || (isZrSite ? '4c' : '8d'),
      label: data.fullName,
      sublattice: data.sublattice,
      siteType: data.siteType,
      volCorrected: data.volCorrected,
      volUncorrected: data.volUncorrected,
      stress: data.stress,
      coord: isZrSite
        ? `${activePhase?.coordinationZr || '8-fold'}`
        : `${activePhase?.coordinationO || '4-fold'}`
    };
  }

  if (state.activeTab === 'overview') {
    syncHashFromState();
  }
}

export function nextTransmutationStep() {
  markUserNavigated();
  stopDecayTour();
  applyTransmutationStep(state.transmutationStep + 1);
}

export function prevTransmutationStep() {
  markUserNavigated();
  stopDecayTour();
  applyTransmutationStep(state.transmutationStep - 1);
}

export function resetTransmutation() {
  markUserNavigated();
  stopDecayTour();
  applyTransmutationStep(0);
}

export function setSublatticePathway(sublattice) {
  if (!sublatticeData[sublattice]) return;
  state.activeSublattice = sublattice;

  ['hybrid', 'oxygen', 'zirconium'].forEach((s) => {
    const btn = document.getElementById(`btn-sublattice-${s}`);
    if (btn) {
      if (s === sublattice) {
        btn.classList.add('bg-zirconia-600', 'text-white', 'font-semibold');
        btn.classList.remove('text-slate-400');
      } else {
        btn.classList.remove('bg-zirconia-600', 'text-white', 'font-semibold');
        btn.classList.add('text-slate-400');
      }
    }
  });

  applyTransmutationStep(state.transmutationStep);
}

export function setVolumeModel(model) {
  if (model !== 'corrected' && model !== 'uncorrected') return;
  state.activeVolumeModel = model;

  const btnCorr = document.getElementById('btn-volmodel-corrected');
  const btnUncorr = document.getElementById('btn-volmodel-uncorrected');
  if (btnCorr && btnUncorr) {
    if (model === 'corrected') {
      btnCorr.classList.add('bg-nuclear-600', 'text-white', 'font-semibold');
      btnCorr.classList.remove('text-slate-400');
      btnUncorr.classList.remove('bg-nuclear-600', 'text-white', 'font-semibold');
      btnUncorr.classList.add('text-slate-400');
    } else {
      btnUncorr.classList.add('bg-nuclear-600', 'text-white', 'font-semibold');
      btnUncorr.classList.remove('text-slate-400');
      btnCorr.classList.remove('bg-nuclear-600', 'text-white', 'font-semibold');
      btnCorr.classList.add('text-slate-400');
    }
  }

  applyTransmutationStep(state.transmutationStep);
}

export function stopDecayTour() {
  if (decayTourTimerId) {
    clearInterval(decayTourTimerId);
    decayTourTimerId = null;
  }
  const btn = document.getElementById('btn-decay-tour');
  if (btn) {
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = '<i class="fa-solid fa-play"></i><span>Play Tour</span>';
  }
}

export function toggleDecayTour() {
  if (decayTourTimerId) {
    stopDecayTour();
    return;
  }
  const btn = document.getElementById('btn-decay-tour');
  if (btn) {
    btn.setAttribute('aria-pressed', 'true');
    btn.innerHTML = '<i class="fa-solid fa-pause"></i><span>Pause Tour</span>';
  }
  decayTourTimerId = setInterval(() => {
    applyTransmutationStep(state.transmutationStep + 1);
  }, 2400);
}

export function toggleLatticeAutoRotate() {
  isAutoRotating = !isAutoRotating;
  const btn = document.getElementById('btn-lattice-autorotate');
  if (btn) {
    btn.setAttribute('aria-pressed', String(isAutoRotating));
    btn.classList.toggle('text-zirconia-400', isAutoRotating);
  }
}

export function toggleStressVectorsVisibility() {
  showStressVectors = !showStressVectors;
  if (vectorArrowGroup) {
    vectorArrowGroup.visible = showStressVectors;
  }
  const btn = document.getElementById('btn-lattice-vectors');
  if (btn) {
    btn.setAttribute('aria-pressed', String(showStressVectors));
    btn.classList.toggle('text-amber-400', showStressVectors);
  }
}

export function resetLatticeCamera() {
  targetRotationX = 0.2;
  targetRotationY = 0.0;
  cameraDistance = 10.0;
  if (latticeGroup) {
    latticeGroup.position.set(0, 0, 0);
  }
}

export const Lattice3D = {
  init: init3DLattice,
  resize: onLatticeResize,
  pause: pause3DLattice,
  resume: resume3DLattice,
  setTheme: setLatticeTheme,
  setPolymorph,
  setRadioparagenesis: function (step, sublattice, volumeMode) {
    if (sublattice && sublatticeData[sublattice]) state.activeSublattice = sublattice;
    if (volumeMode) state.activeVolumeModel = volumeMode;
    if (typeof step === 'number') {
      applyTransmutationStep(step);
    } else {
      applyTransmutationStep(state.transmutationStep);
    }
  }
};

export function getLatticeRuntimeBindings() {
  return {
    getIsLatticeAnimating: () => isLatticeAnimating,
    getLatticeScene: () => latticeScene,
    getAnimationState: () => animationState,
    getTargetRotationX: () => targetRotationX,
    setTargetRotationX: (v) => { targetRotationX = v; },
    getZrCationSpheres: () => zrCationSpheres,
    getOAnionSpheres: () => oAnionSpheres,
    getCentralDopantAtom: () => centralDopantAtom
  };
}
