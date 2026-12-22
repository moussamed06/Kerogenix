// Engine adapters behind one interface, so the architecture can swap engines (ADR-002, "keep it modular").
// Each engine is loaded with a dynamic import, as a physics scene would load it.
import { ASSUMPTIONS as A } from './scenario.mjs'

const R = A.od_m / 2, HALF = A.length_m / 2, MASS = A.kg_per_m * A.length_m

function rapierAdapter(name, load, ccd = true) {
  return {
    name,
    async create(n, poses) {
      const RAPIER = (await load()).default; await RAPIER.init()
      const world = new RAPIER.World({ x: 0, y: -A.g, z: 0 }); world.timestep = A.dt
      world.createCollider(RAPIER.ColliderDesc.cuboid(80, 2, 20).setTranslation(0, -2, 0).setFriction(A.friction).setRestitution(A.restitution))
      const bodies = poses.map((p) => {
        // Rapier cylinders lie along y; rotate 90° about z to lay the joint along x, then apply the yaw about y.
        const cz = Math.SQRT1_2, sy = Math.sin(p.yaw / 2), cy = Math.cos(p.yaw / 2)
        const rot = { x: sy * cz, y: sy * cz, z: cy * cz, w: cy * cz } // q_yaw(y) * q_90(z)
        const b = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z).setRotation(rot).setCcdEnabled(ccd))
        world.createCollider(RAPIER.ColliderDesc.cylinder(HALF, R).setMass(MASS).setFriction(A.friction).setRestitution(A.restitution), b)
        return b
      })
      return {
        step: () => world.step(),
        state: () => { const f = new Float64Array(bodies.length * 7); bodies.forEach((b, i) => { const t = b.translation(), r = b.rotation(); f.set([t.x, t.y, t.z, r.x, r.y, r.z, r.w], i * 7) }); return f },
        maxSpeed: () => Math.max(...bodies.map((b) => { const v = b.linvel(); return Math.hypot(v.x, v.y, v.z) })),
        minY: () => Math.min(...bodies.map((b) => b.translation().y)),
        dispose: () => world.free(),
      }
    },
  }
}

const cannonAdapter = {
  name: 'cannon-es 0.20.0',
  async create(n, poses) {
    const C = await import('cannon-es')
    const world = new C.World({ gravity: new C.Vec3(0, -A.g, 0) })
    world.defaultContactMaterial.friction = A.friction; world.defaultContactMaterial.restitution = A.restitution
    world.addBody(new C.Body({ mass: 0, shape: new C.Plane(), quaternion: new C.Quaternion().setFromEuler(-Math.PI / 2, 0, 0) }))
    const bodies = poses.map((p) => {
      const b = new C.Body({ mass: MASS, shape: new C.Cylinder(R, R, A.length_m, 12), position: new C.Vec3(p.x, p.y, p.z) })
      b.quaternion.setFromEuler(0, p.yaw, Math.PI / 2, 'YZX'); world.addBody(b); return b
    })
    return {
      step: () => world.step(A.dt),
      state: () => { const f = new Float64Array(bodies.length * 7); bodies.forEach((b, i) => f.set([b.position.x, b.position.y, b.position.z, b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w], i * 7)); return f },
      maxSpeed: () => Math.max(...bodies.map((b) => b.velocity.length())),
      minY: () => Math.min(...bodies.map((b) => b.position.y)),
      dispose: () => {},
    }
  },
}

export const ADAPTERS = [
  rapierAdapter('rapier3d-compat 0.21.0, no CCD', () => import('@dimforge/rapier3d-compat'), false),
  rapierAdapter('rapier3d-compat 0.21.0', () => import('@dimforge/rapier3d-compat')),
  rapierAdapter('rapier3d-deterministic-compat 0.21.0', () => import('@dimforge/rapier3d-deterministic-compat')),
  rapierAdapter('rapier3d-simd-compat 0.21.0', () => import('@dimforge/rapier3d-simd-compat')),
  cannonAdapter,
]
