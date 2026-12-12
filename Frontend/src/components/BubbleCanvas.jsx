import { useEffect, useRef } from 'react'

const BUBBLE_PALETTE = [
  { core: 'rgba(168, 85, 247, 0.42)', edge: 'rgba(124, 58, 237, 0.72)', glow: 'rgba(168, 85, 247, 0.35)' }, // purple
  { core: 'rgba(236, 72, 153, 0.40)', edge: 'rgba(219, 39, 119, 0.72)', glow: 'rgba(236, 72, 153, 0.35)' }, // pink
  { core: 'rgba(249, 115, 22, 0.40)', edge: 'rgba(234, 88, 12, 0.72)', glow: 'rgba(249, 115, 22, 0.35)' }, // orange
  { core: 'rgba(192, 132, 252, 0.35)', edge: 'rgba(244, 114, 182, 0.65)', glow: 'rgba(192, 132, 252, 0.3)' }, // glass-violet
]

const randomBetween = (min, max) => Math.random() * (max - min) + min

const createBubble = (width, height, spawnAtEdge = false) => {
  const targetRadius = randomBetween(18, 46)
  const palette = BUBBLE_PALETTE[Math.floor(Math.random() * BUBBLE_PALETTE.length)]
  let x = randomBetween(targetRadius, Math.max(targetRadius + 1, width - targetRadius))
  let y = randomBetween(targetRadius, Math.max(targetRadius + 1, height - targetRadius))
  let vx = randomBetween(-0.9, 0.9)
  let vy = randomBetween(-0.9, 0.9)

  if (spawnAtEdge) {
    const edge = Math.floor(Math.random() * 4) // 0: top, 1: bottom, 2: left, 3: right
    if (edge === 0) {
      y = targetRadius
      vy = randomBetween(0.8, 1.8)
    } else if (edge === 1) {
      y = height - targetRadius
      vy = -randomBetween(0.8, 1.8)
    } else if (edge === 2) {
      x = targetRadius
      vx = randomBetween(0.8, 1.8)
    } else {
      x = width - targetRadius
      vx = -randomBetween(0.8, 1.8)
    }
  }

  return {
    x,
    y,
    vx,
    vy,
    radius: spawnAtEdge ? 2 : targetRadius,
    targetRadius,
    mass: targetRadius * targetRadius,
    palette,
    wobblePhase: randomBetween(0, Math.PI * 2),
  }
}

function BubbleCanvas({ onBubblePop, contentRef }) {
  const canvasRef = useRef(null)
  const onBubblePopRef = useRef(onBubblePop)
  const contentRefRef = useRef(contentRef)

  useEffect(() => {
    onBubblePopRef.current = onBubblePop
  }, [onBubblePop])

  useEffect(() => {
    contentRefRef.current = contentRef
  }, [contentRef])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    let width = 0
    let height = 0
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let rafId = null
    let lastSpawnTime = 0
    let lastAutoPopTime = 0
    const mouse = { x: -9999, y: -9999, prevX: -9999, prevY: -9999, active: false }
    let grabbedBubble = null
    let bubbles = []
    let particles = []

    const getBubbleCount = (w) => (w < 640 ? 12 : 18)

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      width = rect ? rect.width : window.innerWidth
      height = rect ? rect.height : window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const drawGlossyBubble = (b) => {
      if (b.radius <= 0.5) return

      ctx.save()
      ctx.shadowColor = b.palette.glow
      ctx.shadowBlur = 16

      // Translucent 3D glass body
      const grad = ctx.createRadialGradient(
        b.x - b.radius * 0.3,
        b.y - b.radius * 0.3,
        b.radius * 0.1,
        b.x,
        b.y,
        b.radius,
      )
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.45)')
      grad.addColorStop(0.35, b.palette.core)
      grad.addColorStop(0.88, b.palette.edge)
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.55)')

      ctx.beginPath()
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2)
      ctx.fillStyle = grad
      ctx.fill()

      // Subtle glass rim
      ctx.shadowBlur = 0
      ctx.lineWidth = grabbedBubble === b ? 2.5 : 1.25
      ctx.strokeStyle =
        grabbedBubble === b
          ? 'rgba(255, 255, 255, 0.9)'
          : 'rgba(255, 255, 255, 0.38)'
      ctx.stroke()

      // Primary specular highlight
      ctx.beginPath()
      ctx.ellipse(
        b.x - b.radius * 0.32,
        b.y - b.radius * 0.32,
        b.radius * 0.24,
        b.radius * 0.13,
        -Math.PI / 4,
        0,
        Math.PI * 2,
      )
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'
      ctx.fill()

      // Secondary tiny reflection dot
      ctx.beginPath()
      ctx.arc(
        b.x + b.radius * 0.34,
        b.y + b.radius * 0.36,
        b.radius * 0.08,
        0,
        Math.PI * 2,
      )
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)'
      ctx.fill()

      ctx.restore()
    }

    const spawnPopParticles = (b) => {
      const count = 12
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + randomBetween(-0.2, 0.2)
        const speed = randomBetween(2.2, 5.5)
        particles.push({
          x: b.x,
          y: b.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: randomBetween(2.5, 5),
          alpha: 1,
          color: b.palette.edge,
        })
      }
    }

    const resolveCollisions = () => {
      const toPop = new Set()

      for (let i = 0; i < bubbles.length; i += 1) {
        for (let j = i + 1; j < bubbles.length; j += 1) {
          const a = bubbles[i]
          const b = bubbles[j]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const dist = Math.hypot(dx, dy)
          const minDist = a.radius + b.radius

          if (
            dist < minDist &&
            a.radius >= a.targetRadius * 0.9 &&
            b.radius >= b.targetRadius * 0.9
          ) {
            toPop.add(i)
            toPop.add(j)
          }
        }
      }

      if (toPop.size > 0) {
        const indices = Array.from(toPop).sort((a, b) => b - a)
        for (const idx of indices) {
          const b = bubbles[idx]
          if (b === grabbedBubble) {
            grabbedBubble = null
          }
          spawnPopParticles(b)
          bubbles.splice(idx, 1)
        }
      }
    }

    const step = (timestamp = 0) => {
      ctx.clearRect(0, 0, width, height)

      const targetCount = getBubbleCount(width)
      if (bubbles.length < targetCount && timestamp - lastSpawnTime > 1000) {
        bubbles.push(createBubble(width, height, true))
        lastSpawnTime = timestamp
      }

      if (bubbles.length > 0 && timestamp - lastAutoPopTime > 13000) {
        if (lastAutoPopTime !== 0) {
          const idx = Math.floor(Math.random() * bubbles.length)
          const b = bubbles[idx]
          if (b && b !== grabbedBubble) {
            spawnPopParticles(b)
            bubbles.splice(idx, 1)
            bubbles.push(createBubble(width, height, true))
          }
        }
        lastAutoPopTime = timestamp
      }

      for (let i = 0; i < bubbles.length; i += 1) {
        const b = bubbles[i]

        // Smooth grow-in for newly spawned bubbles
        if (b.radius < b.targetRadius) {
          b.radius = Math.min(b.targetRadius, b.radius + 1.4)
        }

        if (grabbedBubble === b && mouse.active) {
          b.vx = Math.max(-12, Math.min(12, (mouse.x - mouse.prevX) * 0.65))
          b.vy = Math.max(-12, Math.min(12, (mouse.y - mouse.prevY) * 0.65))
          b.x = Math.max(b.radius, Math.min(width - b.radius, mouse.x))
          b.y = Math.max(b.radius, Math.min(height - b.radius, mouse.y))
          continue
        }

        // Gentle organic drift
        b.wobblePhase += 0.02
        b.vx += Math.cos(b.wobblePhase) * 0.008
        b.vy += Math.sin(b.wobblePhase) * 0.008

        // Playful mouse repulsion (disabled while carrying a bubble)
        if (mouse.active && !grabbedBubble) {
          const dx = b.x - mouse.x
          const dy = b.y - mouse.y
          const dist = Math.hypot(dx, dy)
          const repelRadius = b.radius + 95

          if (dist > 0 && dist < repelRadius) {
            const force = ((repelRadius - dist) / repelRadius) * 0.65
            b.vx += (dx / dist) * force
            b.vy += (dy / dist) * force
          }
        }

        // Clamp max speed & apply light damping
        const speed = Math.hypot(b.vx, b.vy)
        if (speed > 4.5) {
          b.vx = (b.vx / speed) * 4.5
          b.vy = (b.vy / speed) * 4.5
        }
        b.vx *= 0.995
        b.vy *= 0.995

        b.x += b.vx
        b.y += b.vy

        // Bounce off hero boundaries
        if (b.x - b.radius < 0) {
          b.x = b.radius
          b.vx = Math.abs(b.vx) * 0.95
        } else if (b.x + b.radius > width) {
          b.x = width - b.radius
          b.vx = -Math.abs(b.vx) * 0.95
        }

        if (b.y - b.radius < 0) {
          b.y = b.radius
          b.vy = Math.abs(b.vy) * 0.95
        } else if (b.y + b.radius > height) {
          b.y = height - b.radius
          b.vy = -Math.abs(b.vy) * 0.95
        }

        // Bounce off hero text container so bubbles never overlap text
        const contentEl = contentRefRef.current?.current
        if (contentEl && grabbedBubble !== b) {
          const canvasRect = canvas.getBoundingClientRect()
          const cRect = contentEl.getBoundingClientRect()
          const pad = 14
          const left = cRect.left - canvasRect.left - pad
          const right = cRect.right - canvasRect.left + pad
          const top = cRect.top - canvasRect.top - pad
          const bottom = cRect.bottom - canvasRect.top + pad

          const closestX = Math.max(left, Math.min(b.x, right))
          const closestY = Math.max(top, Math.min(b.y, bottom))
          const dx = b.x - closestX
          const dy = b.y - closestY
          const dist = Math.hypot(dx, dy)

          if (dist < b.radius) {
            if (dist > 0) {
              const nx = dx / dist
              const ny = dy / dist
              b.x = closestX + nx * b.radius
              b.y = closestY + ny * b.radius
              const dot = b.vx * nx + b.vy * ny
              if (dot < 0) {
                b.vx -= 1.8 * dot * nx
                b.vy -= 1.8 * dot * ny
              }
            } else {
              b.y = top - b.radius
              b.vy = -Math.abs(b.vy)
            }
          }
        }
      }

      resolveCollisions()

      for (let i = 0; i < bubbles.length; i += 1) {
        drawGlossyBubble(bubbles[i])
      }

      // Update & draw pop particles
      particles = particles.filter((p) => p.alpha > 0.02)
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.95
        p.vy *= 0.95
        p.alpha *= 0.92

        ctx.save()
        ctx.globalAlpha = p.alpha
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.fill()
        ctx.restore()
      }

      rafId = requestAnimationFrame(step)
    }

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      mouse.prevX = mouse.x
      mouse.prevY = mouse.y
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
      mouse.active = true

      const isOverBubble =
        Boolean(grabbedBubble) ||
        bubbles.some(
          (b) => Math.hypot(mouse.x - b.x, mouse.y - b.y) <= b.radius + 6,
        )
      canvas.style.cursor = isOverBubble ? 'crosshair' : 'default'
    }

    const handleMouseLeave = () => {
      mouse.active = false
      grabbedBubble = null
      canvas.style.cursor = 'default'
    }

    const handleDoubleClick = (e) => {
      const rect = canvas.getBoundingClientRect()
      const clickX = e.clientX - rect.left
      const clickY = e.clientY - rect.top

      for (let i = bubbles.length - 1; i >= 0; i -= 1) {
        const b = bubbles[i]
        if (Math.hypot(clickX - b.x, clickY - b.y) <= b.radius + 8) {
          grabbedBubble = grabbedBubble === b ? null : b
          break
        }
      }
    }

    const handleClick = (e) => {
      if (grabbedBubble) {
        grabbedBubble = null
        return
      }

      const rect = canvas.getBoundingClientRect()
      const clickX = e.clientX - rect.left
      const clickY = e.clientY - rect.top

      for (let i = bubbles.length - 1; i >= 0; i -= 1) {
        const b = bubbles[i]
        if (Math.hypot(clickX - b.x, clickY - b.y) <= b.radius + 6) {
          spawnPopParticles(b)
          bubbles.splice(i, 1)
          bubbles.push(createBubble(width, height, true))
          onBubblePopRef.current?.()
          break
        }
      }
    }

    resize()
    window.addEventListener('resize', resize)

    if (prefersReducedMotion) {
      bubbles = Array.from({ length: getBubbleCount(width) }, () =>
        createBubble(width, height, false),
      )
      ctx.clearRect(0, 0, width, height)
      bubbles.forEach(drawGlossyBubble)
    } else {
      canvas.addEventListener('mousemove', handleMouseMove)
      canvas.addEventListener('mouseleave', handleMouseLeave)
      canvas.addEventListener('dblclick', handleDoubleClick)
      canvas.addEventListener('click', handleClick)
      rafId = requestAnimationFrame(step)
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('mousemove', handleMouseMove)
      canvas.removeEventListener('mouseleave', handleMouseLeave)
      canvas.removeEventListener('dblclick', handleDoubleClick)
      canvas.removeEventListener('click', handleClick)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 z-[1] h-full w-full"
    />
  )
}

export default BubbleCanvas
