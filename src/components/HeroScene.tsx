import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const COUNT = 2400

export default function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const W = mount.clientWidth
    const H = mount.clientHeight

    // ── Renderer ──────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(W, H)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    mount.appendChild(renderer.domElement)

    // ── Scene + Camera ─────────────────────────────────────────
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(65, W / H, 0.1, 300)
    camera.position.set(0, 0, 60)
    camera.lookAt(0, 0, 0)

    // ── Geometry ───────────────────────────────────────────────
    // Home positions — particles spread across a 3D sphere volume
    const homePos = new Float32Array(COUNT * 3)
    const curPos  = new Float32Array(COUNT * 3).fill(0) // start at centre
    const sizes   = new Float32Array(COUNT)
    const drifts  = new Float32Array(COUNT * 3)

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3
      // spherical distribution with varying radii to give depth layers
      const theta = Math.random() * Math.PI * 2
      const phi   = Math.acos(2 * Math.random() - 1)
      const r     = 15 + Math.pow(Math.random(), 0.6) * 55   // bias toward edges

      homePos[i3]     = r * Math.sin(phi) * Math.cos(theta)
      homePos[i3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.55
      homePos[i3 + 2] = r * Math.cos(phi) * 0.65            // deep Z range

      sizes[i] = Math.random() * 3.8 + 1.0

      drifts[i3]     = (Math.random() - 0.5) * 0.012
      drifts[i3 + 1] = (Math.random() - 0.5) * 0.008
      drifts[i3 + 2] = (Math.random() - 0.5) * 0.006
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(curPos, 3))
    geo.setAttribute('aSize',    new THREE.BufferAttribute(sizes, 1))

    // ── Shader material ────────────────────────────────────────
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite:  false,
      vertexShader: `
        attribute float aSize;
        varying float vDepth;
        void main() {
          // depth 0 = close (large), 1 = far (small)
          vDepth = clamp((position.z + 40.0) / 80.0, 0.0, 1.0);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (320.0 / -mvPos.z);
          gl_Position  = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying float vDepth;
        void main() {
          float d = distance(gl_PointCoord, vec2(0.5));
          if (d > 0.5) discard;
          // soft disc
          float alpha = smoothstep(0.5, 0.1, d);
          // closer particles are brighter/whiter, far ones are deeper blue
          vec3 nearCol = vec3(0.6, 0.82, 1.0);   // #99D1FF
          vec3 farCol  = vec3(0.0, 0.28, 0.80);  // #0047CC
          vec3 col = mix(nearCol, farCol, vDepth);
          gl_FragColor = vec4(col, alpha * mix(0.95, 0.45, vDepth));
        }
      `,
    })

    const points = new THREE.Points(geo, mat)
    scene.add(points)

    // ── Mouse state ────────────────────────────────────────────
    // normalised -1 → +1
    const mouse = { nx: 0, ny: 0,   // raw normalised
                    cx: 0, cy: 0,   // smoothed (current)
                    // world-space repulsion centre
                    wx: 0, wy: 0 }

    const onMouseMove = (e: MouseEvent) => {
      mouse.nx =  (e.clientX / window.innerWidth  - 0.5) * 2
      mouse.ny = -(e.clientY / window.innerHeight - 0.5) * 2
      // rough world-space coordinate for repulsion (approx at z=0 plane)
      mouse.wx = mouse.nx * 35
      mouse.wy = mouse.ny * 20
    }
    window.addEventListener('mousemove', onMouseMove)

    // ── Scroll ────────────────────────────────────────────────
    let scrollFrac = 0
    const onScroll = () => {
      scrollFrac = Math.min(1, window.scrollY / (mount.clientHeight * 0.9))
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    // ── Resize ────────────────────────────────────────────────
    const onResize = () => {
      if (!mount) return
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }
    window.addEventListener('resize', onResize)

    // ── Animation loop ─────────────────────────────────────────
    const start = performance.now()
    let raf: number

    const tick = () => {
      raf = requestAnimationFrame(tick)
      const t = (performance.now() - start) / 1000

      // Explosion progress: 0→1 over 1.6s (cubic ease-out)
      const explodeT = Math.min(1, t / 1.6)
      const explodeP = 1 - Math.pow(1 - explodeT, 3)

      // Scroll contracts particles toward centre
      const spreadMul = explodeP * (1 - scrollFrac * 0.75)

      // ── Smooth camera orbit (true 3D parallax) ──────────────
      // Camera moves around the origin so perspective changes per depth
      mouse.cx += (mouse.nx - mouse.cx) * 0.06
      mouse.cy += (mouse.ny - mouse.cy) * 0.06

      const camTiltX = mouse.cx * 22   // horizontal orbit range ±22 units
      const camTiltY = mouse.cy * 14   // vertical orbit range  ±14 units
      const camDist  = 60 + scrollFrac * 8 // pull back slightly on scroll

      camera.position.set(camTiltX, camTiltY, camDist)
      camera.lookAt(0, 0, 0)

      // ── Update particle positions ───────────────────────────
      const pos = geo.attributes.position.array as Float32Array

      for (let i = 0; i < COUNT; i++) {
        const i3 = i * 3

        // Gentle drift
        const wave = Math.sin(t * 0.4 + i * 0.07) * 0.05

        let tx = homePos[i3]     * spreadMul + wave
        let ty = homePos[i3 + 1] * spreadMul + Math.cos(t * 0.3 + i * 0.05) * 0.04
        let tz = homePos[i3 + 2] * spreadMul

        // ── 3D mouse repulsion ─────────────────────────────────
        // Particles near cursor (in XY) are pushed outward in Z
        const dx = tx - mouse.wx * spreadMul
        const dy = ty - mouse.wy * spreadMul
        const dist2D = Math.sqrt(dx * dx + dy * dy) + 0.001
        const repulseR = 12 * spreadMul                     // repulsion radius
        if (dist2D < repulseR && explodeP > 0.5) {
          const force = Math.pow(1 - dist2D / repulseR, 2) * 6
          tx += (dx / dist2D) * force * 0.4
          ty += (dy / dist2D) * force * 0.3
          tz += force * 2.0   // push INTO screen depth — this is the 3D kick
        }

        pos[i3]     = tx
        pos[i3 + 1] = ty
        pos[i3 + 2] = tz
      }

      geo.attributes.position.needsUpdate = true
      renderer.render(scene, camera)
    }

    tick()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      geo.dispose()
      mat.dispose()
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 pointer-events-none"
      aria-hidden
    />
  )
}
