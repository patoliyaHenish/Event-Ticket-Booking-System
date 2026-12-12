import { motion } from 'framer-motion'
import gsap from 'gsap'
import { Button, Typography } from '@mui/material'
import {
  ArrowRight,
  ChevronDown,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import BubbleCanvas from './BubbleCanvas'

function HeroBanner() {
  const heroRef = useRef(null)
  const contentRef = useRef(null)
  const [poppedCount, setPoppedCount] = useState(0)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })

      gsap.to('.hero-image-float', {
        y: -10,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    }, heroRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={heroRef}
      className="animate-gradient-bg relative left-1/2 -mt-12 flex min-h-[calc(100vh-57px)] w-[100vw] -translate-x-1/2 items-center overflow-hidden border-b px-6 py-12 sm:px-12 lg:py-0"
      style={{
        borderColor: 'var(--color-border)',
        backgroundImage:
          'linear-gradient(120deg, color-mix(in srgb, var(--color-primary) 22%, var(--color-surface)), color-mix(in srgb, #ec4899 16%, var(--color-surface)), color-mix(in srgb, #f59e0b 14%, var(--color-surface)), var(--color-surface))',
      }}
    >
      {/* Framer Motion animated ambient color blobs */}
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0], scale: [1, 1.15, 0.95, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full blur-3xl"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--color-primary) 26%, transparent)',
        }}
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, -35, 25, 0], y: [0, 25, -20, 0], scale: [1, 0.9, 1.12, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-24 right-1/4 h-80 w-80 rounded-full blur-3xl"
        style={{
          backgroundColor: 'color-mix(in srgb, #ec4899 20%, transparent)',
        }}
      />

      {/* Interactive 3D-style glossy bubbles */}
      <BubbleCanvas
        contentRef={contentRef}
        onBubblePop={() => setPoppedCount((c) => c + 1)}
      />

      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        {/* Centered Content */}
        <div
          ref={contentRef}
          className="pointer-events-auto flex flex-col items-center gap-7"
        >
          <Typography
            component="h1"
            className="hero-stagger"
            sx={{
              color: 'var(--color-text)',
              fontWeight: 800,
              fontSize: { xs: '2.5rem', sm: '3.5rem', lg: '4.25rem' },
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              textShadow: '0 4px 24px rgba(0, 0, 0, 0.15)',
            }}
          >
            Your Next{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, var(--color-primary), #ec4899, #f59e0b)',
              }}
            >
              Amazing
            </span>{' '}
            Event Awaits!
          </Typography>

          <Typography
            className="hero-stagger max-w-xl text-base sm:text-lg"
            sx={{ color: 'var(--color-text)', opacity: 0.82 }}
          >
            Find and book tickets for the best events, concerts, conferences and
            more — all in one place.
          </Typography>

          <div className="hero-stagger pt-1">
            <Button
              component={Link}
              to="/events"
              variant="contained"
              size="large"
              endIcon={<ArrowRight size={18} />}
              sx={{
                background:
                  'linear-gradient(135deg, var(--color-primary), #ec4899)',
                color: 'var(--color-white)',
                borderRadius: '9999px',
                px: 4,
                py: 1.35,
                fontWeight: 700,
                textTransform: 'none',
                boxShadow:
                  '0 8px 22px color-mix(in srgb, var(--color-primary) 35%, transparent)',
                '&:hover': { opacity: 0.92 },
              }}
            >
              Explore Events
            </Button>
          </div>

        </div>
      </div>

      <motion.button
        type="button"
        aria-label="Scroll down to upcoming events"
        onClick={() =>
          window.scrollTo({
            top: window.innerHeight - 57,
            behavior: 'smooth',
          })
        }
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className="absolute bottom-6 left-1/2 z-20 flex h-10 w-10 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--color-surface) 75%, transparent)',
          color: 'var(--color-text)',
          borderColor: 'var(--color-border)',
        }}
      >
        <ChevronDown size={20} />
      </motion.button>

      <div
        className="pointer-events-none absolute bottom-5 right-6 z-20 hidden rounded-2xl border px-4 py-3 backdrop-blur-md sm:block"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--color-surface) 78%, transparent)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <span
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: 'var(--color-text)' }}
          >
            Bubble game
          </span>
          <span
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold"
            style={{ color: 'var(--color-success)' }}
          >
            <span
              className="h-2 w-2 animate-pulse rounded-full"
              style={{ backgroundColor: 'var(--color-success)' }}
            />
            Live
          </span>
        </div>
        <div className="mt-1 flex items-baseline gap-2">
          <motion.span
            key={poppedCount}
            initial={{ scale: 1.45, y: -3 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 18 }}
            className="inline-block text-2xl font-extrabold"
            style={{ color: 'var(--color-primary)' }}
          >
            {poppedCount}
          </motion.span>
          <span
            className="text-xs font-medium"
            style={{ color: 'var(--color-muted)' }}
          >
            Bubbles popped
          </span>
        </div>
        <p
          className="mt-1 text-[11px]"
          style={{ color: 'var(--color-muted)' }}
        >
          Pop bubbles while discovering events!
        </p>
      </div>
    </section>
  )
}

export default HeroBanner
