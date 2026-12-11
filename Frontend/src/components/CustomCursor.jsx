import { useEffect, useRef, useState } from 'react'

import { useSettings } from '../context/settings'

function CustomCursor() {
  const { showCustomCursor } = useSettings()
  const cursorRef = useRef(null)
  const haloRef = useRef(null)
  const positionRef = useRef({ x: -100, y: -100 })
  const [isVisible, setIsVisible] = useState(false)
  const [isPointer, setIsPointer] = useState(false)
  const [isFinePointer, setIsFinePointer] = useState(false)

  useEffect(() => {
    const pointerQuery = window.matchMedia('(pointer: fine)')
    const updatePointerType = () => setIsFinePointer(pointerQuery.matches)
    updatePointerType()

    if (!pointerQuery.matches) {
      pointerQuery.addEventListener('change', updatePointerType)
      return () => pointerQuery.removeEventListener('change', updatePointerType)
    }

    let animationFrame

    const render = () => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${positionRef.current.x}px, ${positionRef.current.y}px, 0)`
      }

      if (haloRef.current) {
        haloRef.current.style.transform = `translate3d(${positionRef.current.x}px, ${positionRef.current.y}px, 0)`
      }

      animationFrame = window.requestAnimationFrame(render)
    }

    const handleMove = (event) => {
      positionRef.current = { x: event.clientX, y: event.clientY }
      setIsVisible(true)
    }

    const handleLeave = () => setIsVisible(false)
    const handleOver = (event) => {
      const target = event.target
      setIsPointer(
        target instanceof Element &&
          Boolean(target.closest('a, button, input, textarea, select, [role="button"]')),
      )
    }

    window.addEventListener('mousemove', handleMove)
    document.addEventListener('mouseleave', handleLeave)
    document.addEventListener('mouseover', handleOver)
    animationFrame = window.requestAnimationFrame(render)

    return () => {
      window.removeEventListener('mousemove', handleMove)
      document.removeEventListener('mouseleave', handleLeave)
      document.removeEventListener('mouseover', handleOver)
      window.cancelAnimationFrame(animationFrame)
      pointerQuery.removeEventListener('change', updatePointerType)
    }
  }, [])

  if (!isFinePointer || !showCustomCursor) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999]"
      style={{ opacity: isVisible ? 1 : 0 }}
    >
      <span
        ref={haloRef}
        className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--color-accent) 16%, transparent), color-mix(in srgb, var(--color-primary) 7%, transparent) 45%, transparent 70%)',
          transition:
            'width 220ms ease, height 220ms ease, opacity 220ms ease',
          width: isPointer ? 72 : 48,
          height: isPointer ? 72 : 48,
          opacity: isPointer ? 1 : 0.65,
        }}
      />
      <svg
        ref={cursorRef}
        className="absolute left-0 top-0"
        width={isPointer ? 22 : 18}
        height={isPointer ? 22 : 18}
        viewBox="0 0 32 32"
        style={{
          filter:
            'drop-shadow(0 3px 6px color-mix(in srgb, var(--color-primary) 35%, transparent))',
          transition: 'width 160ms ease, height 160ms ease',
        }}
      >
        <path
          d="M4 3.5 27.5 18l-10.2 1.9-5.1 8.6L4 3.5Z"
          fill="var(--color-surface)"
          stroke="var(--color-primary-dark)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="m8.3 8.3 12.9 8.3-6.7 1.2-3.2 5.4-3-15Z"
          fill="var(--color-primary-light)"
        />
        <path
          d="m17.3 19.9 3.7 6.4"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

export default CustomCursor
