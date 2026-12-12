import { motion } from 'framer-motion'
import { Button, TextField, Typography } from '@mui/material'
import {
  ArrowRight,
  CalendarDays,
  Cpu,
  GraduationCap,
  Mail,
  MapPin,
  Music,
  Palette,
  Phone,
  ShieldCheck,
  Ticket,
  Trophy,
  Utensils,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'

import { useProfileQuery } from '../api/authApi'
import { useGetEventsQuery } from '../api/eventApi'
import heroImage from '../assets/hero.jpg'
import HeroBanner from '../components/HeroBanner'
import { getEventImageUrl } from '../utils/eventImage'

const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

const highlights = [
  {
    icon: Zap,
    title: 'Instant Confirmation',
    description:
      'Reserve your seats in seconds with real-time availability and immediate booking confirmation.',
  },
  {
    icon: ShieldCheck,
    title: 'Safe & Reliable',
    description:
      'Protected transactions prevent overselling so your confirmed seats are always guaranteed.',
  },
  {
    icon: Ticket,
    title: 'Curated Experiences',
    description:
      'Discover concerts, tech summits, sports, and workshops happening near you.',
  },
]

const categoryCards = [
  { label: 'Music', icon: Music },
  { label: 'Technology', icon: Cpu },
  { label: 'Sports', icon: Trophy },
  { label: 'Arts', icon: Palette },
  { label: 'Education', icon: GraduationCap },
  { label: 'Food', icon: Utensils },
]

const howItWorksSteps = [
  {
    step: '01',
    title: 'Pick an Event',
    description: 'Browse upcoming concerts, workshops, and live shows near you.',
  },
  {
    step: '02',
    title: 'Choose Your Seats',
    description: 'Select the number of tickets with real-time seat availability.',
  },
  {
    step: '03',
    title: 'Instant Confirmation',
    description: 'Complete your booking in seconds and get instant confirmation.',
  },
]

function Home() {
  const { data: profileData } = useProfileQuery()
  const { data: eventsData, isLoading } = useGetEventsQuery({
    page: 1,
    limit: 3,
  })

  const isAuthenticated = Boolean(profileData?.profile)
  const featuredEvents = eventsData?.events ?? []
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: '',
  })

  const handleContactSubmit = (e) => {
    e.preventDefault()
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      toast.error('Please fill in all fields.')
      return
    }
    toast.success('Message sent! We will get back to you soon.')
    setContactForm({ name: '', email: '', message: '' })
  }

  return (
    <div className="space-y-14 pb-10">
      <HeroBanner isAuthenticated={isAuthenticated} />

      {/* Featured Events */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Typography
              variant="h4"
              component="h2"
              fontWeight={800}
              style={{ color: 'var(--color-text)' }}
            >
              Upcoming Events
            </Typography>
            <Typography
              variant="body2"
              className="mt-1"
              style={{ color: 'var(--color-muted)' }}
            >
              Handpicked events happening soon — grab your tickets before they
              sell out.
            </Typography>
          </div>
          <Button
            component={Link}
            to="/events"
            endIcon={<ArrowRight size={16} />}
            sx={{ color: 'var(--color-primary)', fontWeight: 700 }}
          >
            View all events
          </Button>
        </div>

        {isLoading ? (
          <Typography style={{ color: 'var(--color-muted)' }}>
            Loading upcoming events...
          </Typography>
        ) : featuredEvents.length === 0 ? (
          <div
            className="rounded-2xl border p-8 text-center"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <Typography fontWeight={700} style={{ color: 'var(--color-text)' }}>
              No upcoming events yet
            </Typography>
            <Typography
              variant="body2"
              className="mt-1"
              style={{ color: 'var(--color-muted)' }}
            >
              Check back soon for new events.
            </Typography>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredEvents.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.1 }}
                whileHover={{ y: -6 }}
                className="flex"
              >
                <Link
                  to={`/events/${event.id}`}
                  className="group flex w-full flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:shadow-xl"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                {event.image_url ? (
                  <div className="overflow-hidden">
                    <img
                      src={getEventImageUrl(event.image_url)}
                      alt={event.name}
                      className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div
                    className="flex h-44 w-full items-center justify-center"
                    style={{
                      backgroundColor:
                        'color-mix(in srgb, var(--color-primary) 10%, var(--color-background))',
                      color: 'var(--color-primary)',
                    }}
                  >
                    <Ticket
                      size={36}
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
                        style={{
                          color: 'var(--color-primary)',
                          backgroundColor:
                            'color-mix(in srgb, var(--color-primary) 12%, transparent)',
                        }}
                      >
                        {event.category}
                      </span>
                      <span
                        className="inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize"
                        style={{
                          color:
                            event.status === 'cancelled'
                              ? 'var(--color-error)'
                              : event.status === 'completed'
                                ? 'var(--color-muted)'
                                : 'var(--color-success)',
                          backgroundColor:
                            event.status === 'cancelled'
                              ? 'color-mix(in srgb, var(--color-error) 12%, transparent)'
                              : event.status === 'completed'
                                ? 'color-mix(in srgb, var(--color-muted) 12%, transparent)'
                                : 'color-mix(in srgb, var(--color-success) 12%, transparent)',
                        }}
                      >
                        {event.status ?? 'active'}
                      </span>
                    </div>
                    <Typography
                      variant="h6"
                      fontWeight={700}
                      className="mt-3"
                      style={{ color: 'var(--color-text)' }}
                    >
                      {event.name}
                    </Typography>
                    <div
                      className="mt-3 space-y-1.5 text-sm"
                      style={{ color: 'var(--color-muted)' }}
                    >
                      <p className="flex items-center gap-2">
                        <CalendarDays size={15} aria-hidden="true" />
                        {formatDate(event.event_date)}
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin size={15} aria-hidden="true" />
                        {event.venue}
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-5 flex items-center justify-between border-t pt-4"
                    style={{ borderColor: 'var(--color-border)' }}
                  >
                    <span
                      className="text-lg font-bold"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      ₹{Number(event.ticket_price).toFixed(2)}
                    </span>
                    <span
                      className="text-xs font-semibold"
                      style={{ color: 'var(--color-muted)' }}
                    >
                      {event.seats_available} seats left
                    </span>
                  </div>
                </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Browse by Category */}
      <section className="space-y-6">
        <div>
          <Typography
            variant="h4"
            component="h2"
            fontWeight={800}
            style={{ color: 'var(--color-text)' }}
          >
            Browse by Category
          </Typography>
          <Typography
            variant="body2"
            className="mt-1"
            style={{ color: 'var(--color-muted)' }}
          >
            Jump straight into the experiences you love most.
          </Typography>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categoryCards.map(({ label, icon: Icon }, index) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.06 }}
              whileHover={{ y: -4 }}
            >
              <Link
                to={`/events?category=${encodeURIComponent(label)}`}
                className="group flex flex-col items-center gap-3 rounded-2xl border p-5 text-center transition-all duration-300 hover:shadow-lg"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text)',
                }}
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110"
                  style={{
                    backgroundColor:
                      'color-mix(in srgb, var(--color-primary) 14%, transparent)',
                    color: 'var(--color-primary)',
                  }}
                >
                  <Icon size={22} aria-hidden="true" />
                </div>
                <span className="text-sm font-bold">{label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-6">
        <div>
          <Typography
            variant="h4"
            component="h2"
            fontWeight={800}
            style={{ color: 'var(--color-text)' }}
          >
            How It Works
          </Typography>
          <Typography
            variant="body2"
            className="mt-1"
            style={{ color: 'var(--color-muted)' }}
          >
            Three simple steps from discovery to your seat.
          </Typography>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {howItWorksSteps.map(({ step, title, description }, index) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.1 }}
              className="rounded-2xl border p-6"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <span
                className="inline-block rounded-lg px-2.5 py-1 text-xs font-extrabold"
                style={{
                  backgroundColor:
                    'color-mix(in srgb, var(--color-primary) 14%, transparent)',
                  color: 'var(--color-primary)',
                }}
              >
                STEP {step}
              </span>
              <Typography
                variant="h6"
                fontWeight={700}
                className="mt-4"
                style={{ color: 'var(--color-text)' }}
              >
                {title}
              </Typography>
              <Typography
                variant="body2"
                className="mt-2"
                style={{ color: 'var(--color-muted)' }}
              >
                {description}
              </Typography>
            </motion.div>
          ))}
        </div>
      </section>

      {/* About Us */}
      <motion.section
        id="about-us"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="grid items-center gap-8 rounded-3xl border p-8 sm:p-12 lg:grid-cols-12"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex flex-col gap-5 lg:col-span-7">
          <span
            className="inline-block w-fit rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
            style={{
              backgroundColor:
                'color-mix(in srgb, var(--color-primary) 14%, transparent)',
              color: 'var(--color-primary)',
            }}
          >
            About Us
          </span>
          <Typography
            component="h2"
            sx={{
              color: 'var(--color-text)',
              fontWeight: 800,
              fontSize: { xs: '1.75rem', sm: '2.15rem' },
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
            }}
          >
            Connecting People with{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, var(--color-primary), #ec4899)',
              }}
            >
              Unforgettable Live Experiences
            </span>
          </Typography>
          <Typography
            variant="body1"
            style={{ color: 'var(--color-muted)', lineHeight: 1.7 }}
          >
            Event Tickets is built to make discovering and booking live events
            effortless. From sold-out music festivals and tech conferences to
            local workshops, we provide real-time seat availability, transparent
            pricing, and instant confirmation—so you can focus on the moments
            that matter.
          </Typography>

          <div className="grid grid-cols-3 gap-4 pt-3">
            {[
              { value: '10K+', label: 'Tickets Booked' },
              { value: '50+', label: 'Live Venues' },
              { value: '99.9%', label: 'Reliable Booking' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border p-4 text-center"
                style={{
                  backgroundColor: 'var(--color-background)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <p
                  className="text-2xl font-extrabold sm:text-3xl"
                  style={{ color: 'var(--color-primary)' }}
                >
                  {stat.value}
                </p>
                <p
                  className="mt-1 text-xs font-semibold"
                  style={{ color: 'var(--color-muted)' }}
                >
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="grid grid-cols-2 gap-3">
            <div
              className="row-span-2 overflow-hidden rounded-tl-3xl rounded-br-3xl rounded-tr-xl rounded-bl-xl border"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <img
                src={heroImage}
                alt="Live music festival"
                className="h-full min-h-[220px] w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
            <div
              className="overflow-hidden rounded-tr-3xl rounded-bl-3xl rounded-tl-xl rounded-br-xl border"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <img
                src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80"
                alt="Tech conference audience"
                className="h-28 w-full object-cover transition-transform duration-500 hover:scale-105 sm:h-32"
              />
            </div>
            <div
              className="overflow-hidden rounded-full border"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <img
                src="https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=600&q=80"
                alt="Concert stage lights"
                className="h-28 w-full object-cover transition-transform duration-500 hover:scale-105 sm:h-32"
              />
            </div>
            <div
              className="col-span-2 overflow-hidden rounded-2xl border"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <img
                src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80"
                alt="Live event crowd"
                className="h-28 w-full object-cover transition-transform duration-500 hover:scale-105 sm:h-32"
              />
            </div>
          </div>
        </div>
      </motion.section>

      {/* Highlights */}
      <section className="grid gap-6 md:grid-cols-3">
        {highlights.map(({ icon: Icon, title, description }, index) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: index * 0.1 }}
            whileHover={{ y: -4 }}
            className="rounded-2xl border p-6"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div
              className="flex h-11 w-11 items-center justify-center rounded-xl"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--color-primary) 14%, transparent)',
                color: 'var(--color-primary)',
              }}
            >
              <Icon size={22} aria-hidden="true" />
            </div>
            <Typography
              variant="h6"
              fontWeight={700}
              className="mt-4"
              style={{ color: 'var(--color-text)' }}
            >
              {title}
            </Typography>
            <Typography
              variant="body2"
              className="mt-2"
              style={{ color: 'var(--color-muted)' }}
            >
              {description}
            </Typography>
          </motion.div>
        ))}
      </section>

      {/* Contact Us */}
      <motion.section
        id="contact-us"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="grid items-center gap-10 rounded-3xl border p-8 sm:p-12 lg:grid-cols-12"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex flex-col gap-5 lg:col-span-5">
          <span
            className="inline-block w-fit rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
            style={{
              backgroundColor:
                'color-mix(in srgb, var(--color-primary) 14%, transparent)',
              color: 'var(--color-primary)',
            }}
          >
            Contact Us
          </span>
          <Typography
            component="h2"
            sx={{
              color: 'var(--color-text)',
              fontWeight: 800,
              fontSize: { xs: '1.75rem', sm: '2.15rem' },
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
            }}
          >
            Have Questions?{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, var(--color-primary), #ec4899)',
              }}
            >
              Get in Touch
            </span>
          </Typography>
          <Typography
            variant="body2"
            style={{ color: 'var(--color-muted)', lineHeight: 1.7 }}
          >
            Need help with a booking or want to host your event with us? Reach
            out and our team will respond promptly.
          </Typography>

          <div
            className="space-y-3 pt-2 text-sm"
            style={{ color: 'var(--color-text)' }}
          >
            <p className="flex items-center gap-3">
              <Mail size={18} style={{ color: 'var(--color-primary)' }} />
              support@eventtickets.com
            </p>
            <p className="flex items-center gap-3">
              <Phone size={18} style={{ color: 'var(--color-primary)' }} />
              +91 98765 43210
            </p>
            <p className="flex items-center gap-3">
              <MapPin size={18} style={{ color: 'var(--color-primary)' }} />
              Surat, Gujarat, India
            </p>
          </div>
        </div>

        <form
          onSubmit={handleContactSubmit}
          className="flex flex-col gap-4 lg:col-span-7"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              fullWidth
              size="small"
              label="Your Name"
              value={contactForm.name}
              onChange={(e) =>
                setContactForm((prev) => ({ ...prev, name: e.target.value }))
              }
              sx={{
                '& .MuiInputBase-input': { color: 'var(--color-text)' },
                '& .MuiInputLabel-root': { color: 'var(--color-muted)' },
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'var(--color-border)',
                },
              }}
            />
            <TextField
              fullWidth
              size="small"
              type="email"
              label="Email Address"
              value={contactForm.email}
              onChange={(e) =>
                setContactForm((prev) => ({ ...prev, email: e.target.value }))
              }
              sx={{
                '& .MuiInputBase-input': { color: 'var(--color-text)' },
                '& .MuiInputLabel-root': { color: 'var(--color-muted)' },
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'var(--color-border)',
                },
              }}
            />
          </div>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Message"
            value={contactForm.message}
            onChange={(e) =>
              setContactForm((prev) => ({ ...prev, message: e.target.value }))
            }
            sx={{
              '& .MuiInputBase-input': { color: 'var(--color-text)' },
              '& .MuiInputLabel-root': { color: 'var(--color-muted)' },
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: 'var(--color-border)',
              },
            }}
          />
          <Button
            type="submit"
            variant="contained"
            endIcon={<ArrowRight size={16} />}
            sx={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-white)',
              borderRadius: '12px',
              px: 3.5,
              py: 1.2,
              fontWeight: 700,
              '&:hover': { backgroundColor: 'var(--color-primary-dark)' },
            }}
          >
            Send Message
          </Button>
        </form>
      </motion.section>
    </div>
  )
}

export default Home
