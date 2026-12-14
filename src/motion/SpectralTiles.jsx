import { useEffect, useRef } from 'react'
import { Renderer, Program, Mesh, Triangle, Texture } from 'ogl'
import { gsap } from './gsap.js'
import { prefersReducedMotion } from './SmoothScroll.jsx'
import { onIntroDone } from './LogoLoader.jsx'

/**
 * Spectral Tiles — an original WebGL implementation inspired by the ReactBits Pro
 * "Spectral Tiles" idea, tuned to Leaf's greens. A video (or image) is shown
 * through a grid of glass tiles: a green spectral sweep travels across the grid,
 * tiles near the cursor magnify with chromatic separation, and the grid reveals
 * outward from the centre when the page intro finishes.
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

  // intro: tiles light up outward from the centre with jitter
  float dc = length((cuv - 0.5) * vec2(aspect, 1.0));
  float reveal = clamp(uIntro * 2.4 - dc * 1.5 - r * 0.5, 0.0, 1.0);
  reveal = reveal * reveal * (3.0 - 2.0 * reveal);

  // cursor proximity
  float md = length((cuv - uMouse) * vec2(aspect, 1.0));
  float prox = smoothstep(0.42, 0.0, md) * uHover;
  vec2 dir = normalize((cuv - uMouse) * vec2(aspect, 1.0) + 1e-4);

  // per-tile glass: magnify near the cursor, gentle breathing drift
  vec2 uv = vUv - (local - 0.5) / cells * prox * 0.55;
  uv += (vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5) * 0.0035 * sin(uTime * 0.7 + r * 6.2831);

  vec2 tuv = cover(uv);
  float ca = (0.0015 + prox * 0.011 + r * 0.0015) * uStrength;
  vec2 off = dir / vec2(aspect, 1.0) * ca;
  vec3 col;
  col.r = texture2D(uTex, tuv + off).r;
  col.g = texture2D(uTex, tuv).g;
  col.b = texture2D(uTex, tuv - off).b;

  // botanical grade: pull midtones toward emerald, keep highlights warm
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  vec3 graded = mix(uBase, mix(uC2, vec3(0.97, 0.95, 0.9), 0.55), smoothstep(0.05, 0.95, lum));
  col = mix(col, graded, 0.32);

  // spectral sweep — a slow diagonal band of green light, phase-shifted per tile
  float band = sin((cuv.x * 1.25 + cuv.y * 0.75) * 5.5 - uTime * 0.9 + r * 1.6) * 0.5 + 0.5;
  band = pow(band, 10.0);
  col += spectral(r * 0.6 + uTime * 0.04 + cuv.x * 0.5) * band * 0.26 * uStrength;
  col += spectral(r + uTime * 0.12) * prox * 0.22 * uStrength;

  // tile seams + a fine champagne rim that brightens near the cursor
  vec2 e = min(local, 1.0 - local) * uTile;
  float m = min(e.x, e.y);
  float seam = smoothstep(0.0, 1.1, m);
  float rim = 1.0 - smoothstep(0.0, 3.0, m);
  col = mix(mix(col, uBase, 0.55), col, seam);
  col += vec3(0.79, 0.64, 0.36) * rim * (0.05 + prox * 0.35);

  // unrevealed tiles are deep forest; a lime flash as each one turns
  vec3 dark = uBase + spectral(r) * 0.025;
  col = mix(dark, col, reveal);
  col += uC2 * (reveal * (1.0 - reveal)) * 0.9;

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
  tileSize = 72,
  strength = 1,
  colors = ['#0B4035', '#84CC16', '#C9A45C'],
  base = '#031C18',
  className = '',
}) {
  const host = useRef(null)

  useEffect(() => {
    const el = host.current
    const reduced = prefersReducedMotion()
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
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

    const texture = new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR, wrapS: gl.CLAMP_TO_EDGE, wrapT: gl.CLAMP_TO_EDGE })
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
        uStrength: { value: strength },
        uC1: { value: hex(colors[0]) },
        uC2: { value: hex(colors[1]) },
        uC3: { value: hex(colors[2]) },
        uBase: { value: hex(base) },
      },
    })
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program })
    const U = program.uniforms

    // media: try the video first, fall back to the poster image
    let vid = null
    const useImage = () => {
      if (!image) return
      const im = new Image()
      im.crossOrigin = 'anonymous'
      im.onload = () => {
        texture.image = im
        U.uTexRes.value = [im.naturalWidth, im.naturalHeight]
      }
      im.src = image
    }
    if (video) {
      vid = document.createElement('video')
      Object.assign(vid, { muted: true, loop: true, playsInline: true, autoplay: true, crossOrigin: 'anonymous', preload: 'auto' })
      vid.setAttribute('muted', '')
      vid.addEventListener('loadeddata', () => {
        U.uTexRes.value = [vid.videoWidth, vid.videoHeight]
        texture.image = vid
        vid.play().catch(() => {})
      })
      vid.addEventListener('error', useImage, { once: true })
      vid.src = video
      useImage() // show the poster while the video buffers
    } else useImage()

    const resize = () => {
      const { width, height } = el.getBoundingClientRect()
      renderer.setSize(Math.max(1, width), Math.max(1, height))
      U.uRes.value = [gl.canvas.width, gl.canvas.height]
    }
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    resize()

    // pointer
    const target = { x: 0.5, y: 0.5, h: 0 }
    const onMove = (e) => {
      const b = el.getBoundingClientRect()
      target.x = (e.clientX - b.left) / b.width
      target.y = 1 - (e.clientY - b.top) / b.height
      target.h = 1
    }
    const onLeave = () => (target.h = 0)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)

    // intro waits for the logo loader
    let introTween
    if (!reduced) onIntroDone(() => (introTween = gsap.to(U.uIntro, { value: 1, duration: 2.6, ease: 'power2.out', delay: 0.1 })))

    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(el)
    const tick = (t) => {
      if (!visible) return
      U.uTime.value = reduced ? 0 : t
      const m = U.uMouse.value
      m[0] += (target.x - m[0]) * 0.08
      m[1] += (target.y - m[1]) * 0.08
      U.uHover.value += (target.h - U.uHover.value) * 0.06
      if (vid && texture.image === vid && vid.readyState >= vid.HAVE_CURRENT_DATA) texture.needsUpdate = true
      renderer.render({ scene: mesh })
    }
    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      introTween?.kill()
      ro.disconnect()
      io.disconnect()
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      if (vid) {
        vid.pause()
        vid.removeAttribute('src')
        vid.load()
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      gl.canvas.remove()
    }
  }, [video, image, tileSize, strength, base, colors[0], colors[1], colors[2]]) // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={host} className={`spectral-tiles ${className}`} style={image ? { '--spectral-fallback': `url(${image})` } : undefined} aria-hidden="true" />
}
