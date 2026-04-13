'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'

const SALON_NAME = process.env.NEXT_PUBLIC_SALON_NAME ?? 'Venus Nails'

interface Client {
  id: string
  phone: string
  name: string | null
  stamps: number
  total_stamps_earned: number
}

interface PhoneFormProps {
  onClientFound: (client: Client) => void
}

export default function PhoneForm({ onClientFound }: PhoneFormProps) {
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [step, setStep] = useState<'phone' | 'name'>('phone')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handlePhoneSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!phone.trim()) return
    setLoading(true)
    const supabase = createClient()
    const { data: existing } = await supabase
      .from('clients').select('*').eq('phone', phone.trim()).single()
    if (existing) {
      localStorage.setItem('vn_client_id', existing.id)
      onClientFound(existing)
    } else {
      setStep('name')
    }
    setLoading(false)
  }

  async function handleNameSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!name.trim()) return
    setLoading(true)
    const supabase = createClient()
    const { data, error: insertError } = await supabase
      .from('clients').insert({ phone: phone.trim(), name: name.trim() }).select().single()
    if (insertError || !data) {
      setError('No se pudo crear la cuenta. Intenta de nuevo.')
      setLoading(false)
      return
    }
    localStorage.setItem('vn_client_id', data.id)
    onClientFound(data)
    setLoading(false)
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'rgba(255,255,255,0.04)',
    border: 'none',
    borderBottom: '1px solid rgba(201,168,76,0.35)',
    borderRadius: 0,
    padding: '12px 0',
    color: 'var(--cream)',
    fontSize: '1.1rem',
    fontFamily: 'var(--font-body)',
    outline: 'none',
    transition: 'border-color 0.2s',
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-8"
      style={{ background: 'radial-gradient(ellipse at top, #1a073a 0%, #08011a 60%)' }}
    >
      {/* Ambient glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(139,127,255,0.1) 0%, transparent 70%)', filter: 'blur(50px)' }}
      />

      <div className="w-full max-w-xs card-reveal" style={{ zIndex: 1 }}>
        {/* Wordmark */}
        <div className="text-center mb-12">
          <div
            className="text-5xl mb-3 font-medium leading-none shimmer-text"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {SALON_NAME}
          </div>
          <div
            className="h-px w-16 mx-auto mt-4"
            style={{ background: 'linear-gradient(90deg, transparent, var(--gold), transparent)' }}
          />
          <p
            className="mt-4 text-xs tracking-[0.25em] uppercase"
            style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}
          >
            Programa de fidelidad
          </p>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handlePhoneSubmit} className="space-y-8">
            <div>
              <label
                className="block text-xs tracking-widest uppercase mb-3"
                style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}
              >
                Número de teléfono
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="300 123 4567"
                style={inputStyle}
                required
              />
            </div>
            {error && (
              <p className="text-xs" style={{ color: '#e88a8a' }}>{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 text-sm tracking-widest uppercase font-medium transition-opacity disabled:opacity-40"
              style={{
                background: 'linear-gradient(135deg, var(--gold), var(--gold-light))',
                color: '#08011a',
                borderRadius: '0.5rem',
                fontFamily: 'var(--font-body)',
                letterSpacing: '0.15em',
              }}
            >
              {loading ? '...' : 'Continuar'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleNameSubmit} className="space-y-8">
            <p
              className="text-center text-sm"
              style={{ color: 'var(--muted)', fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.1rem' }}
            >
              Bienvenida — ¿cómo te llamas?
            </p>
            <div>
              <label
                className="block text-xs tracking-widest uppercase mb-3"
                style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}
              >
                Tu nombre
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre"
                style={inputStyle}
                required
              />
            </div>
            {error && (
              <p className="text-xs" style={{ color: '#e88a8a' }}>{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 text-sm tracking-widest uppercase font-medium transition-opacity disabled:opacity-40"
              style={{
                background: 'linear-gradient(135deg, var(--gold), var(--gold-light))',
                color: '#08011a',
                borderRadius: '0.5rem',
                fontFamily: 'var(--font-body)',
                letterSpacing: '0.15em',
              }}
            >
              {loading ? '...' : 'Crear mi tarjeta'}
            </button>
            <button
              type="button"
              onClick={() => setStep('phone')}
              className="w-full text-xs underline underline-offset-4 transition-opacity hover:opacity-60"
              style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}
            >
              Volver
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
