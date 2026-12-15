import { useEffect, useRef } from 'react'
import { Renderer, Program, Mesh, Triangle, Texture } from 'ogl'
import { gsap } from './gsap.js'
import { isCoarsePointer, prefersReducedMotion } from './SmoothScroll.jsx'
import { onIntroDone } from './LogoLoader.jsx'

/**
 * Spectral Tiles — WebGL glass-tile hero shader tuned to Leaf's botanical
 * emerald and antique gold palette. Optimised with cached bounds, mobile DPR
 * capping, subtle refraction (no harsh chromatic streaking), visibility pausing,
 * and single-frame rendering under prefers-reduced-motion.
 */
const vertex = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position, 0., 1.); }
`

const fragment = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uTexRes;
uniform float uTime;
uniform float uIntro;
uniform float uHover;
uniform vec2 uMouse;
uniform float uTile;
uniform float uStrength;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec3 uBase;
varying vec2 vUv;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

vec2 cover(vec2 uv){
  float ra = uRes.x / uRes.y;
  float ta = uTexRes.x / uTexRes.y;
  vec2 s = ra > ta ? vec2(1.0, ta / ra) : vec2(ra / ta, 1.0);
  return (uv - 0.5) * s + 0.5;
}

vec3 spectral(float t){
  t = fract(t);
  vec3 a = mix(uC1, uC2, smoothstep(0.0, 0.5, t));
  return mix(a, uC3, smoothstep(0.5, 1.0, t));
}

void main(){
  float aspect = uRes.x / uRes.y;
  vec2 cells = uRes / uTile;
  vec2 id = floor(vUv * cells);
  vec2 local = fract(vUv * cells);
  float r = hash(id);
  vec2 cuv = (id + 0.5) / cells;

  // Center-outward architectural reveal
  float dc = length((cuv - 0.5) * vec2(aspect, 1.0));
  float reveal = clamp(uIntro * 2.4 - dc * 1.45 - r * 0.45, 0.0, 1.0);
  reveal = reveal * reveal * (3.0 - 2.0 * reveal);

  // Subtle pointer lens on desktop
  float md = length((cuv - uMouse) * vec2(aspect, 1.0));
  float prox = smoothstep(0.38, 0.0, md) * uHover;
  vec2 dir = normalize((cuv - uMouse) * vec2(aspect, 1.0) + 1e-4);

  vec2 uv = vUv - (local - 0.5) / cells * prox * 0.42;
  uv += (vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5) * 0.0022 * sin(uTime * 0.55 + r * 6.2831);

  vec2 tuv = cover(uv);
  // Restrained prism refraction — never creates rainbow smears on narrow viewports
  float ca = (0.0007 + prox * 0.0045) * uStrength;
  vec2 off = dir / vec2(max(aspect, 0.9), 1.0) * ca;
  vec3 col;
  col.r = texture2D(uTex, clamp(tuv + off, 0.001, 0.999)).r;
  col.g = texture2D(uTex, clamp(tuv, 0.001, 0.999)).g;
  col.b = texture2D(uTex, clamp(tuv - off, 0.001, 0.999)).b;

  // Botanical emerald + warm highlight grade
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  vec3 graded = mix(uBase, mix(uC1, vec3(0.97, 0.95, 0.9), 0.52), smoothstep(0.06, 0.94, lum));
  col = mix(col, graded, 0.36);

  // Quiet diagonal light sweep across tiles
  float band = sin((cuv.x * 1.2 + cuv.y * 0.7) * 5.0 - uTime * 0.72 + r * 1.4) * 0.5 + 0.5;
  band = pow(band, 11.0);
  col += spectral(r * 0.5 + uTime * 0.03 + cuv.x * 0.4) * band * 0.16 * uStrength;
  col += spectral(r + uTime * 0.08) * prox * 0.14 * uStrength;

  // Hairline glass seams + subtle champagne rim near cursor
  vec2 e = min(local, 1.0 - local) * uTile;
  float m = min(e.x, e.y);
  float seam = smoothstep(0.0, 1.1, m);
  float rim = 1.0 - smoothstep(0.0, 2.6, m);
  col = mix(mix(col, uBase, 0.46), col, seam);
  col += vec3(0.79, 0.64, 0.36) * rim * (0.04 + prox * 0.24);

  vec3 dark = uBase + uC1 * 0.06;
  col = mix(dark, col, reveal);
  col += uC3 * (reveal * (1.0 - reveal)) * 0.32;

  gl_FragColor = vec4(col, 1.0);
}
`

const hex = (h) => {
  const n = parseInt(h.replace('#', ''), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export default function SpectralTiles({
  video,
  image,
  tileSize = 78,
  strength = 1,
  colors = ['#0B4035', '#234E42', '#C9A45C'],
  base = '#031C18',
  className = '',
}) {
  const host = useRef(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    const reduced = prefersReducedMotion()
    const coarse = isCoarsePointer()
    const dpr = coarse ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
    let renderer
    try {
      renderer = new Renderer({ dpr, alpha: false, antialias: false })
    } catch {
      el.classList.add('spectral--fallback')
      return
    }
    const gl = renderer.gl
    gl.clearColor(...hex(base), 1)
    el.appendChild(gl.canvas)

    const texture = new Texture(gl, {
      generateMipmaps: false,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE,
    })
    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        uTex: { value: texture },
        uRes: { value: [1, 1] },
        uTexRes: { value: [16, 9] },
        uTime: { value: 0 },
        uIntro: { value: reduced ? 1 : 0 },
        uHover: { value: 0 },
        uMouse: { value: [0.5, 0.5] },
        uTile: { value: tileSize * dpr },
        uStrength: { value: coarse ? strength * 0.7 : strength },
        uC1: { value: hex(colors[0]) },
        uC2: { value: hex(colors[1]) },
        uC3: { value: hex(colors[2]) },
        uBase: { value: hex(base) },
      },
    })
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program })
    const U = program.uniforms

    const renderOnce = () => renderer.render({ scene: mesh })

    let vid = null
    const useImage = () => {
      if (!image) return
      const im = new Image()
      im.crossOrigin = 'anonymous'
      im.decoding = 'async'
      im.fetchPriority = 'high'
      im.onload = () => {
        texture.image = im
        U.uTexRes.value = [im.naturalWidth, im.naturalHeight]
        renderOnce()
      }
      im.src = image
    }
    if (video) {
      vid = document.createElement('video')
      Object.assign(vid, { muted: true, loop: true, playsInline: true, autoplay: true, crossOrigin: 'anonymous', preload: 'metadata' })
      vid.setAttribute('muted', '')
      vid.addEventListener('loadeddata', () => {
        U.uTexRes.value = [vid.videoWidth, vid.videoHeight]
        texture.image = vid
        vid.play().catch(() => {})
      })
      vid.addEventListener('error', useImage, { once: true })
      vid.src = video
      useImage()
    } else {
      useImage()
    }

    let bounds = el.getBoundingClientRect()
    const resize = () => {
      bounds = el.getBoundingClientRect()
      const w = Math.max(1, bounds.width)
      const h = Math.max(1, bounds.height)
      renderer.setSize(w, h)
      U.uRes.value = [gl.canvas.width, gl.canvas.height]
      const responsiveTile = w < 640 ? Math.max(54, Math.round(tileSize * 0.76)) : tileSize
      U.uTile.value = responsiveTile * dpr
      renderOnce()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    resize()

    const target = { x: 0.5, y: 0.5, h: 0 }
    const onMove = (e) => {
      target.x = (e.clientX - bounds.left) / Math.max(1, bounds.width)
      target.y = 1 - (e.clientY - bounds.top) / Math.max(1, bounds.height)
      target.h = 1
    }
    const onLeave = () => {
      target.h = 0
    }
    if (!coarse && !reduced) {
      el.addEventListener('pointermove', onMove, { passive: true })
      el.addEventListener('pointerleave', onLeave)
    }

    let introTween
    if (!reduced) {
      onIntroDone(() => {
        introTween = gsap.to(U.uIntro, { value: 1, duration: 2.1, ease: 'power2.out', delay: 0.05 })
      })
    }

    let visible = true
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    io.observe(el)

    const tick = (t) => {
      if (!visible || document.hidden) return
      U.uTime.value = t
      const m = U.uMouse.value
      m[0] += (target.x - m[0]) * 0.08
      m[1] += (target.y - m[1]) * 0.08
      U.uHover.value += (target.h - U.uHover.value) * 0.06
      if (vid && texture.image === vid && vid.readyState >= vid.HAVE_CURRENT_DATA) texture.needsUpdate = true
      renderer.render({ scene: mesh })
    }

    if (!reduced) gsap.ticker.add(tick)
    else renderOnce()

    return () => {
      gsap.ticker.remove(tick)
      introTween?.kill()
      ro.disconnect()
      io.disconnect()
      if (!coarse && !reduced) {
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerleave', onLeave)
      }
      if (vid) {
        vid.pause()
        vid.removeAttribute('src')
        vid.load()
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      gl.canvas.remove()
    }
  }, [video, image, tileSize, strength, base, colors[0], colors[1], colors[2]]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      ref={host}
      className={`spectral-tiles ${className}`}
      style={image ? { '--spectral-fallback': `url(${image})` } : undefined}
      aria-hidden="true"
    />
  )
}
