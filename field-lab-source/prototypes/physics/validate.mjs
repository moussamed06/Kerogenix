// Accuracy checks against closed-form mechanics (textbook results), for each engine.
// 1 Free fall, no contact: y(t) = y0 - g t^2 / 2.
// 2 Block sliding down a 30° incline with Coulomb friction mu: a = g (sin θ - mu cos θ).
// 3 Block at rest on a 20° incline with mu = 0.4 (tan 20° = 0.364 < 0.4): must not slide.
const g = 9.81, dt = 1 / 60

async function rapierTests(load) {
  const R = (await load()).default; await R.init(); const out = {}
  { const w = new R.World({ x: 0, y: -g, z: 0 }); w.timestep = dt
    const b = w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0, 100, 0)); w.createCollider(R.ColliderDesc.ball(0.5), b)
    for (let i = 0; i < 120; i++) w.step(); const t = 120 * dt
    out.free_fall_err_m = b.translation().y - (100 - g * t * t / 2); w.free() }
  for (const [deg, mu, key] of [[30, 0.4, 'incline30'], [20, 0.4, 'incline20']]) {
    const th = (deg * Math.PI) / 180, w = new R.World({ x: 0, y: -g, z: 0 }); w.timestep = dt
    const rot = { x: 0, y: 0, z: Math.sin(-th / 2), w: Math.cos(-th / 2) } // slope descends toward +x
    w.createCollider(R.ColliderDesc.cuboid(50, 1, 5).setRotation(rot).setFriction(mu).setFrictionCombineRule(R.CoefficientCombineRule.Min))
    const n = { x: Math.sin(th), y: Math.cos(th) }
    const b = w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(n.x * 1.5, n.y * 1.5, 0).setRotation(rot).lockRotations())
    w.createCollider(R.ColliderDesc.cuboid(0.5, 0.5, 0.5).setFriction(mu).setFrictionCombineRule(R.CoefficientCombineRule.Min), b)
    for (let i = 0; i < 30; i++) w.step(); const p0 = b.translation(), v0 = b.linvel()
    for (let i = 0; i < 120; i++) w.step(); const v1 = b.linvel()
    const along = (v) => v.x * Math.cos(th) - v.y * Math.sin(th)
    const aSim = (along(v1) - along(v0)) / (120 * dt), aTrue = Math.max(0, g * (Math.sin(th) - mu * Math.cos(th)))
    out[key] = { a_sim: +aSim.toFixed(4), a_true: +aTrue.toFixed(4), err_pct: aTrue ? +((100 * (aSim - aTrue)) / aTrue).toFixed(2) : null, slid_m: +Math.hypot(b.translation().x - p0.x, b.translation().y - p0.y).toFixed(4) }
    w.free()
  }
  return out
}

async function cannonTests() {
  const C = await import('cannon-es'), out = {}
  { const w = new C.World({ gravity: new C.Vec3(0, -g, 0) }); const b = new C.Body({ mass: 1, shape: new C.Sphere(0.5), position: new C.Vec3(0, 100, 0) }); w.addBody(b)
    for (let i = 0; i < 120; i++) w.step(dt); const t = 120 * dt; out.free_fall_err_m = b.position.y - (100 - g * t * t / 2) }
  for (const [deg, mu, key] of [[30, 0.4, 'incline30'], [20, 0.4, 'incline20']]) {
    const th = (deg * Math.PI) / 180, w = new C.World({ gravity: new C.Vec3(0, -g, 0) })
    w.defaultContactMaterial.friction = mu; w.defaultContactMaterial.restitution = 0
    const q = new C.Quaternion().setFromEuler(0, 0, -th)
    w.addBody(new C.Body({ mass: 0, shape: new C.Box(new C.Vec3(50, 1, 5)), quaternion: q }))
    const b = new C.Body({ mass: 1, shape: new C.Box(new C.Vec3(0.5, 0.5, 0.5)), position: new C.Vec3(Math.sin(th) * 1.5, Math.cos(th) * 1.5, 0), quaternion: q.clone(), fixedRotation: true }); w.addBody(b)
    for (let i = 0; i < 30; i++) w.step(dt); const p0 = b.position.clone(), v0 = b.velocity.clone()
    for (let i = 0; i < 120; i++) w.step(dt)
    const along = (v) => v.x * Math.cos(th) - v.y * Math.sin(th)
    const aSim = (along(b.velocity) - along(v0)) / (120 * dt), aTrue = Math.max(0, g * (Math.sin(th) - mu * Math.cos(th)))
    out[key] = { a_sim: +aSim.toFixed(4), a_true: +aTrue.toFixed(4), err_pct: aTrue ? +((100 * (aSim - aTrue)) / aTrue).toFixed(2) : null, slid_m: +b.position.vsub(p0).length().toFixed(4) }
  }
  return out
}

export async function validateAll() {
  return {
    'rapier3d-deterministic-compat 0.21.0': await rapierTests(() => import('@dimforge/rapier3d-deterministic-compat')),
    'rapier3d-compat 0.21.0': await rapierTests(() => import('@dimforge/rapier3d-compat')),
    'cannon-es 0.20.0': await cannonTests(),
  }
}
if (typeof process !== 'undefined' && process.argv[1]?.endsWith('validate.mjs')) console.log(JSON.stringify(await validateAll(), null, 1))
