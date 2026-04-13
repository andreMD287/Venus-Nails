'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLogin() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await fetch('/api/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })
    if (res.ok) {
      router.push('/admin')
    } else {
      setError('Contraseña incorrecta')
    }
    setLoading(false)
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-8"
      style={{ background: 'radial-gradient(ellipse at top, #1a073a 0%, #08011a 60%)' }}
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(139,127,255,0.1) 0%, transparent 70%)', filter: 'blur(50px)' }}
      />

      <div className="card-reveal w-full max-w-xs" style={{ zIndex: 1 }}>
        <div className="text-center mb-12">
          <p
            className="text-xs tracking-[0.3em] uppercase mb-4"
            style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}
          >
            Acceso estilista
          </p>
          <h1
            className="shimmer-text text-4xl font-medium"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Panel
          </h1>
          <div className="h-px w-16 mx-auto mt-4"
            style={{ background: 'linear-gradient(90deg, transparent, var(--gold), transparent)' }}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label
              className="block text-xs tracking-widest uppercase mb-3"
              style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}
            >
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                borderBottom: '1px solid rgba(201,168,76,0.35)',
                padding: '10px 0',
                color: 'var(--cream)',
                fontSize: '1.1rem',
                fontFamily: 'var(--font-body)',
                outline: 'none',
              }}
            />
          </div>

          {error && (
            <p className="text-xs" style={{ color: '#e88a8a', fontFamily: 'var(--font-body)' }}>
              {error}
            </p>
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
            {loading ? '...' : 'Ingresar'}
          </button>
        </form>
      </div>
    </div>
  )
}
