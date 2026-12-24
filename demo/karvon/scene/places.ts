import type { Rgb } from './colour'
import karvon from '../data/karvon.bin?url'
import karvonSmall from '../data/karvon-small.bin?url'
import karvonTall from '../data/karvon-tall.bin?url'
import karvonTallSmall from '../data/karvon-tall-small.bin?url'
import samarqand from '../data/samarqand.bin?url'
import samarqandSmall from '../data/samarqand-small.bin?url'
import otov from '../data/otov.bin?url'
import otovSmall from '../data/otov-small.bin?url'
import buxoro from '../data/buxoro.bin?url'
import buxoroSmall from '../data/buxoro-small.bin?url'
import xiva from '../data/xiva.bin?url'
import xivaSmall from '../data/xiva-small.bin?url'

export interface Shape {
  /** Files for large and for small screens; null stands for loose sand. */
  files: [string, string] | null
  /** Distance between grains in metres, for both files. */
  gap: [number, number]
  /** How far away the camera was when the grains were scattered. */
  from: number
}

/** How many grains a monument is made of: on large screens and on phones. */
export const GRAINS: [number, number] = [170000, 72000]

export const SHAPES = {
  karvon: { files: [karvon, karvonSmall], gap: [0.041, 0.063], from: 74 },
  karvonTall: { files: [karvonTall, karvonTallSmall], gap: [0.04, 0.062], from: 74 },
  samarqand: { files: [samarqand, samarqandSmall], gap: [0.138, 0.211], from: 150 },
  otov: { files: [otov, otovSmall], gap: [0.02, 0.03], from: 35 },
  buxoro: { files: [buxoro, buxoroSmall], gap: [0.105, 0.16], from: 128 },
  xiva: { files: [xiva, xivaSmall], gap: [0.086, 0.132], from: 92 },
  qum: { files: null, gap: [0.05, 0.07], from: 48 },
} satisfies Record<string, Shape>

export type ShapeName = keyof typeof SHAPES

/** The camera goes round a point and always looks straight ahead, so that towers stay upright. */
export interface View {
  /** Point on the ground, x and z. */
  centre: [number, number]
  /** Degrees around it and height of the eyes, on arrival and on leaving. */
  turn: [number, number]
  eyes: [number, number]
  fov: number
  /** Metres that must fit into the width and into the height of the picture. */
  span: number
  rise: number
  /** Where the horizon runs and how far the scene is moved to the right, as shares of the screen. */
  horizon: number
  shift: number
}

export interface Place {
  shape: ShapeName
  view: View
  /** Upright screens look closer, and may show another shape. */
  tall: Partial<View> & { shape?: ShapeName }
  sky: [string, string]
  sand: string
  /** Direction of the sun and the strength of both lights. */
  sun: Rgb
  key: Rgb
  ambient: Rgb
  haze: [number, number]
  /** Height of the dunes, and the distance at which they begin and are full. */
  dunes: [number, number, number]
  /** 1 for places lit by fire instead of the sun. */
  fire: number
  paving: number
  caravan: number
  night: number
  lake: number
}

const day = { fire: 0, paving: 0, caravan: 0, night: 0, lake: 0 }
const night: Omit<Place, 'view' | 'tall'> = {
  ...day,
  shape: 'otov',
  sky: ['#03131d', '#11505c'],
  sand: '#c98f66',
  sun: [0.2, 0.9, 0.3],
  key: [2.3, 1.15, 0.4],
  ambient: [0.055, 0.13, 0.18],
  haze: [40, 190],
  dunes: [10, 34, 130],
  fire: 1,
  night: 1,
  lake: 1,
}

/** Stops of the journey in the order in which the page shows them. */
export const PLACES: Place[] = [
  {
    ...day,
    shape: 'karvon',
    view: {
      centre: [-1, 0],
      turn: [-24, 2],
      eyes: [8, 11.5],
      fov: 30,
      span: 62,
      rise: 39,
      horizon: 0.4,
      shift: 0,
    },
    tall: {
      shape: 'karvonTall',
      centre: [0, 0],
      span: 34,
      rise: 80,
      fov: 40,
      eyes: [9, 12],
      horizon: 0.4,
    },
    sky: ['#ff7f6b', '#ffd3a4'],
    sand: '#f5b37c',
    sun: [0.78, 0.42, 0.46],
    key: [1.3, 1.02, 0.74],
    ambient: [0.46, 0.47, 0.66],
    haze: [70, 330],
    dunes: [13, 34, 120],
    caravan: 1,
  },
  {
    ...day,
    shape: 'samarqand',
    view: {
      centre: [0, -20],
      turn: [-13, 12],
      eyes: [11, 19],
      fov: 34,
      span: 152,
      rise: 95,
      horizon: 0.44,
      shift: 0,
    },
    tall: { centre: [0, -30], span: 66, rise: 140, fov: 40, horizon: 0.42 },
    sky: ['#6fd3cf', '#fdf0cf'],
    sand: '#f0c096',
    sun: [-0.62, 0.62, 0.72],
    key: [1.25, 1.06, 0.82],
    ambient: [0.46, 0.53, 0.7],
    haze: [120, 420],
    dunes: [10, 120, 270],
    paving: 1,
  },
  {
    ...night,
    view: {
      centre: [0.5, -6],
      turn: [-15, 13],
      eyes: [4.4, 6.6],
      fov: 32,
      span: 40,
      rise: 25,
      horizon: 0.4,
      shift: 0.05,
    },
    tall: { centre: [0, -4], span: 18, rise: 38, fov: 40, horizon: 0.4, shift: 0 },
  },
  {
    ...day,
    shape: 'buxoro',
    view: {
      centre: [-3, -8],
      turn: [-17, 12],
      eyes: [9, 15],
      fov: 34,
      span: 146,
      rise: 91,
      horizon: 0.5,
      shift: 0.02,
    },
    tall: { centre: [-7, -6], span: 54, rise: 115, fov: 40, horizon: 0.47, shift: 0 },
    sky: ['#a3265a', '#ff9a58'],
    sand: '#ef9f72',
    sun: [-0.86, 0.3, 0.42],
    key: [1.75, 0.95, 0.5],
    ambient: [0.44, 0.25, 0.44],
    haze: [110, 400],
    dunes: [8, 130, 290],
    paving: 1,
  },
  {
    ...day,
    shape: 'qum',
    view: {
      centre: [1, 0],
      turn: [-34, -6],
      eyes: [8, 11],
      fov: 32,
      span: 48,
      rise: 30,
      horizon: 0.4,
      shift: 0.04,
    },
    tall: { span: 22, rise: 47, fov: 40, horizon: 0.4, shift: 0 },
    sky: ['#159fb0', '#d5f3e4'],
    sand: '#ffad5c',
    sun: [0.74, 0.4, 0.3],
    key: [1.38, 1.08, 0.7],
    ambient: [0.4, 0.5, 0.68],
    haze: [60, 260],
    dunes: [17, -2, -1],
    caravan: 1,
  },
  {
    ...day,
    shape: 'xiva',
    view: {
      centre: [2, -6],
      turn: [-15, 14],
      eyes: [7, 12],
      fov: 34,
      span: 104,
      rise: 65,
      horizon: 0.51,
      shift: 0.02,
    },
    tall: { centre: [-3, -4], span: 46, rise: 98, fov: 40, horizon: 0.48, shift: 0 },
    sky: ['#f58fab', '#ffe3cb'],
    sand: '#f4bd92',
    sun: [0.72, 0.5, 0.52],
    key: [1.32, 1, 0.78],
    ambient: [0.5, 0.45, 0.62],
    haze: [100, 360],
    dunes: [9, 110, 250],
    paving: 0.6,
  },
  {
    ...night,
    view: {
      centre: [-4, -20],
      turn: [-9, 5],
      eyes: [2.4, 3],
      fov: 38,
      span: 88,
      rise: 55,
      horizon: 0.82,
      shift: 0.24,
    },
    tall: { centre: [0, -16], turn: [-5, 5], span: 30, rise: 64, fov: 46, horizon: 1.1, shift: 0 },
  },
]
