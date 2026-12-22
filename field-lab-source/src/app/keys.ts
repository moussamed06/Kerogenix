// Keyboard camera control (plan section 6): arrows orbit, Shift+arrows pan, + / - zoom, Home resets the view.
import * as THREE from 'three'
import type { OrbitControls } from 'three-stdlib'

export function handleKey(ev: KeyboardEvent | React.KeyboardEvent, c: OrbitControls | null, reset: () => void): boolean {
  if (!c) return false
  const cam = c.object as THREE.PerspectiveCamera
  const off = cam.position.clone().sub(c.target)
  const k = ev.key, step = 0.08
  if (k === 'Home') { reset(); return true }
  if (k === '+' || k === '=' || k === '-' || k === '_') {
    off.multiplyScalar(k === '+' || k === '=' ? 0.85 : 1 / 0.85)
    if (off.length() > c.maxDistance) off.setLength(c.maxDistance)
    cam.position.copy(c.target).add(off); c.update(); return true
  }
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(k)) return false
  if (ev.shiftKey) {
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrix, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrix, 1)
    const d = off.length() * 0.05
    const move = k === 'ArrowLeft' ? right.multiplyScalar(-d) : k === 'ArrowRight' ? right.multiplyScalar(d) : k === 'ArrowUp' ? up.multiplyScalar(d) : up.multiplyScalar(-d)
    cam.position.add(move); c.target.add(move)
  } else {
    const sph = new THREE.Spherical().setFromVector3(off)
    if (k === 'ArrowLeft') sph.theta -= step; if (k === 'ArrowRight') sph.theta += step
    if (k === 'ArrowUp') sph.phi = Math.max(0.05, sph.phi - step); if (k === 'ArrowDown') sph.phi = Math.min(Math.PI - 0.05, sph.phi + step)
    off.setFromSpherical(sph); cam.position.copy(c.target).add(off)
  }
  c.update(); return true
}
