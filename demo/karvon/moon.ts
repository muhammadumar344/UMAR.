/**
 * Sun and Moon over the yurt camp, from the short series of the Astronomical
 * Almanac. Good to about a third of a degree, which is a minute or two of time.
 */
const RAD = Math.PI / 180
const MINUTE = 60_000
const sin = (degrees: number): number => Math.sin(degrees * RAD)
const cos = (degrees: number): number => Math.cos(degrees * RAD)
const wrap = (degrees: number): number => ((degrees % 360) + 360) % 360

/** Yurts on the shore of Aydarko‘l. Uzbekistan is five hours ahead of UTC all year. */
export const CAMP = { latitude: 40.9, longitude: 66.9 }
export const UTC_OFFSET = 5

/** Days since noon on 1 January 2000. */
const daysOf = (time: number): number => time / 86_400_000 - 10957.5

export interface Body {
  /** Place among the stars and the angle by which it seems lower to us than to the Earth’s centre. */
  longitude: number
  latitude: number
  parallax: number
}

export const sunAt = (time: number): Body => {
  const d = daysOf(time)
  const g = 357.528 + 0.9856003 * d
  const longitude = wrap(280.46 + 0.9856474 * d + 1.915 * sin(g) + 0.02 * sin(2 * g))
  return { longitude, latitude: 0, parallax: 0 }
}

export const moonAt = (time: number): Body => {
  const t = daysOf(time) / 36525
  const [a, b, c, e] = [
    135.0 + 477198.87 * t,
    259.3 - 413335.36 * t,
    235.7 + 890534.22 * t,
    269.9 + 954397.74 * t,
  ] as const
  return {
    longitude: wrap(
      218.32 +
        481267.881 * t +
        6.29 * sin(a) -
        1.27 * sin(b) +
        0.66 * sin(c) +
        0.21 * sin(e) -
        0.19 * sin(357.5 + 35999.05 * t) -
        0.11 * sin(186.5 + 966404.03 * t),
    ),
    latitude:
      5.13 * sin(93.3 + 483202.02 * t) +
      0.28 * sin(228.2 + 960400.89 * t) -
      0.28 * sin(318.3 + 6003.15 * t) -
      0.17 * sin(217.6 - 407332.21 * t),
    parallax: 0.9508 + 0.0518 * cos(a) + 0.0095 * cos(b) + 0.0078 * cos(c) + 0.0028 * cos(e),
  }
}

export interface Phase {
  /** 0 is a new moon, 90 the first quarter, 180 a full moon. */
  angle: number
  /** Lit part of the disc, from 0 to 1. */
  light: number
}

export const phaseAt = (time: number): Phase => {
  const moon = moonAt(time)
  const angle = wrap(moon.longitude - sunAt(time).longitude)
  return { angle, light: (1 - cos(moon.latitude) * cos(angle)) / 2 }
}

/** Degrees above the horizon of the camp. */
export const heightOf = (body: Body, time: number, place = CAMP): number => {
  const tilt = 23.439
  const x = cos(body.latitude) * cos(body.longitude)
  const y = cos(tilt) * cos(body.latitude) * sin(body.longitude) - sin(tilt) * sin(body.latitude)
  const z = sin(tilt) * cos(body.latitude) * sin(body.longitude) + cos(tilt) * sin(body.latitude)
  const sidereal = 280.46061837 + 360.98564736629 * daysOf(time) + place.longitude
  const hour = sidereal - Math.atan2(y, x) / RAD
  const flat = Math.hypot(x, y)
  const height = Math.asin(sin(place.latitude) * z + cos(place.latitude) * flat * cos(hour)) / RAD
  return height - body.parallax * cos(height)
}

export interface Night extends Phase {
  sunset: number
  sunrise: number
  /** Moments when the Moon crosses the horizon while the Sun is down. */
  moonrise: number | null
  moonset: number | null
  /** Minutes with neither the Moon nor any trace of twilight. */
  dark: number
}

/** The night that begins on the given day at the camp. */
export const nightOf = (day: string): Night => {
  const noon = Date.parse(`${day}T12:00:00Z`) - UTC_OFFSET * 60 * MINUTE
  const night: Night = {
    ...phaseAt(noon + 12 * 60 * MINUTE),
    sunset: 0,
    sunrise: 0,
    moonrise: null,
    moonset: null,
    dark: 0,
  }
  // the disc is seen on the horizon while its centre is still a little below it
  const isUp = (height: number): boolean => height > -0.833

  let wasSun = true
  let wasMoon = false
  for (let time = noon; time < noon + 24 * 60 * MINUTE; time += MINUTE) {
    const sun = heightOf(sunAt(time), time)
    if (wasSun && !isUp(sun)) night.sunset = time
    if (!wasSun && isUp(sun)) night.sunrise = time
    wasSun = isUp(sun)
    if (night.sunrise) break

    const moon = isUp(heightOf(moonAt(time), time))
    if (night.sunset && time > night.sunset) {
      if (moon && !wasMoon) night.moonrise = time
      if (!moon && wasMoon) night.moonset = time
      if (!moon && sun < -18) night.dark++
    }
    wasMoon = moon
  }
  return night
}

/** Clock at the camp, for example `21:05`. */
export const clock = (time: number): string =>
  new Date(time + UTC_OFFSET * 60 * MINUTE).toISOString().slice(11, 16)

export const phaseName = ({ angle, light }: Phase): string => {
  if (light < 0.03) return 'yangi oy'
  if (light > 0.97) return 'to‘lin oy'
  const isGrowing = angle < 180
  if (light < 0.4) return isGrowing ? 'yangi hilol' : 'eski hilol'
  if (light < 0.6) return 'yarim oy'
  return isGrowing ? 'to‘lishayotgan oy' : 'kamayayotgan oy'
}

/** Outline of the lit part inside a circle of the given radius, for an SVG path. */
export const moonPath = ({ angle, light }: Phase, radius: number): string => {
  const r = radius
  const side = angle < 180 ? 1 : 0
  const inner = Math.abs(1 - 2 * light) * r
  const bulge = light > 0.5 ? side : 1 - side
  return `M0 ${-r}A${r} ${r} 0 0 ${side} 0 ${r}A${inner.toFixed(2)} ${r} 0 0 ${bulge} 0 ${-r}Z`
}
