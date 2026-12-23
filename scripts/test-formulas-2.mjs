import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const section = (i, j) => JSON.parse(readFileSync(new URL('../content/ch0' + i + '.json', import.meta.url))).sections[j-1]
const contains = (i, j, ...terms) => {
  const s = section(i, j)
  const text = [s.engineering, s.deepDive.content, ...s.keyTakeaways].join('\n')
  for (const term of terms) assert.ok(text.includes(term), 'Missing ' + i + '.' + j + ' ' + term)
}
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, a + ' vs ' + b)

// 5.1–5.8. Dose, resolution, contrast, angles, pitch and photon count.
near(500e-6 / 350e-9, 1429, .5)
near(Math.sqrt(.365 * 10), 1.9, .05)
for (const [lambda, resolution, focus] of [[193,241.25,268.06],[13.5,16.875,18.75]]) {
  near(.75 * lambda / .6, resolution, .005)
  near(.5 * lambda / .6**2, focus, .005)
}
for (const [gamma, result] of [[2,.5195],[3,.366],[5,.2263],[10,.1146]]) {
  const ratio = 10 ** (1 / gamma)
  near((ratio - 1) / (ratio + 1), result, .0005)
}
for (const [lens, dry, wet] of [[1.5,41.8,73.7],[1.56,39.9,67.4]]) {
  near(Math.asin(1 / lens) * 180 / Math.PI, dry, .05)
  near(Math.asin(1.44 / lens) * 180 / Math.PI, wet, .05)
}
near(2 * .28 * 193 / 1.35, 80, .1)
near((1 - .7 ** 10) * 100, 97.2, .05)
for (const [lambda, N] of [[193,2920],[13.5,204]]) {
  const energy = 1239.8 / lambda * 1.602176634e-19
  near(3e-3 * (10e-7)**2 / energy, N, N * .002)
}
contains(5, 8, '97.2%', '2.8%')

// 6.1–6.7. Volumetric expansion, Deal–Grove, normalized orientation, C–V and EOT.
near(200 / 2.2, 91, .5)
near(3e19 / 5e16, 600, 1e-6)
const A = .15, B = .03, xi = .1
for (const t of [0, 1, 10, 100]) {
  const tau = (xi**2 + A*xi) / B
  const x = A/2 * (Math.sqrt(1 + 4*B*(t+tau)/A**2) - 1)
  near((x*x + A*x) / B, t + tau, 1e-10)
}
near(1.68 / 1.4, 1.2, 1e-12)
contains(6, 4, '1.68 : 1.20 : 1', '1.68/1.4=1.20')
near(Math.sqrt(2.2), 1.48, .005)
near(-.1e-6 * (-.3) * 1e9, 30, 1e-10)
contains(6, 6, String.raw`\Delta V_{FB}=-\frac{\Delta Q_f}{C_{ox}}`)
near(4 * 3.9 / 16, .975, 1e-10)

// 7.1–7.6. Sheet resistance, half Gaussian, predeposition and charged defects.
near(1 / (900 * 3e-4), 3.7, .005)
const dt = (3e-4)**2 / (4 * Math.log(4e17 / 1e15))
near(4e17 * Math.sqrt(Math.PI * dt), 4.34e13, .005e13)
near(dt / 1.5e-13 / 3600, 6.95, .005)
near(Math.PI * (4.3e13 / 2.5e20)**2 / (4 * 4.2e-15), 5.5, .05)
const kT = 8.617e-5 * 1273.15
const arsenic = ratio => .011 * Math.exp(-3.44 / kT) + 31 * Math.exp(-4.15 / kT) * ratio
near(arsenic(1), 1.42e-15, .005e-15)
near(arsenic(1e20 / 7.14e18), 1.65e-14, .005e-14)
contains(7, 5, '1.42\\times 10^{-15}', '1.65\\times 10^{-14}')
near(.2 * 4 + .8 * .25, 1, 1e-12)
console.log('Chapters 5–7: lithography, oxidation and dopant calculations passed')
