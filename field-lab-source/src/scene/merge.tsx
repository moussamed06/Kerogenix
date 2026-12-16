// Merge the static meshes under a group into one draw call, with each mesh's colour baked into vertex colours.
// Instanced lattices and meshes marked userData.keep (the animated flame) are left alone.
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function MergeStatic({ children, hl = false, roughness = 0.7, metalness = 0.1 }: { children: ReactNode; hl?: boolean; roughness?: number; metalness?: number }) {
  const ref = useRef<THREE.Group>(null)
  const mat = useRef<THREE.MeshStandardMaterial | null>(null)
  useLayoutEffect(() => {
    const g = ref.current; if (!g) return
    g.updateWorldMatrix(true, true)
    const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), m = new THREE.Matrix4()
    const parts: THREE.BufferGeometry[] = [], hidden: THREE.Mesh[] = []
    g.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh || (mesh as THREE.InstancedMesh).isInstancedMesh || mesh.userData.keep) return
      const src = mesh.material as THREE.MeshStandardMaterial
      const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()
      for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k)
      if (!geo.attributes.normal) geo.computeVertexNormals()
      geo.applyMatrix4(m.multiplyMatrices(inv, mesh.matrixWorld))
      const c = src.color ?? new THREE.Color('#888'), n = geo.attributes.position.count, col = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3)
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
      parts.push(geo); hidden.push(mesh)
    })
    if (!parts.length) return
    const merged = mergeGeometries(parts); parts.forEach((p) => p.dispose())
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness, metalness, side: THREE.DoubleSide })
    mat.current = material
    const out = new THREE.Mesh(merged, material); out.castShadow = true; out.receiveShadow = true
    hidden.forEach((h) => { h.visible = false })
    g.add(out)
    return () => { g.remove(out); merged.dispose(); material.dispose(); hidden.forEach((h) => { h.visible = true }); mat.current = null }
  }, [roughness, metalness])
  useLayoutEffect(() => {
    const m = mat.current; if (!m) return
    m.emissive.set(hl ? '#ff5600' : '#000000'); m.emissiveIntensity = hl ? 0.45 : 0
  })
  return <group ref={ref}>{children}</group>
}
