'use client'

import { useEffect, useState } from 'react'
import { QRCodeSVG as QRCode } from 'qrcode.react'
import { createClient } from '@/lib/supabase'

interface Client {
  id: string
  phone: string
  name: string | null
  stamps: number
  total_stamps_earned: number
}

interface StampCardProps {
  client: Client
  onLogout: () => void
}

const STAMPS_REQUIRED = parseInt(process.env.NEXT_PUBLIC_STAMPS_REQUIRED ?? '8', 10)
const SALON_NAME = process.env.NEXT_PUBLIC_SALON_NAME ?? 'Venus Nails'

export default function StampCard({ client: initialClient, onLogout }: StampCardProps) {
  const [client, setClient] = useState<Client>(initialClient)
  const [newStampIndex, setNewStampIndex] = useState<number | null>(null)

  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel(`client-${initialClient.id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'clients', filter: `id=eq.${initialClient.id}` },
        (payload) => {
          const updated = payload.new as Client
          const prev = client.stamps
          setClient(updated)
          if (updated.stamps > prev) {
            setNewStampIndex(updated.stamps - 1)
            setTimeout(() => setNewStampIndex(null), 700)
          }
        }
      )
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [initialClient.id, client.stamps])

  const redeemable = client.stamps >= STAMPS_REQUIRED
  const progress = (client.stamps / STAMPS_REQUIRED) * 100

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-5"
      style={{ background: 'radial-gradient(ellipse at top, #1a073a 0%, #08011a 60%)' }}
    >
      {/* Ambient glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(139,127,255,0.12) 0%, transparent 70%)', filter: 'blur(40px)' }}
      />

      {/* Main card */}
      <div className="card-luxury card-reveal w-full max-w-sm overflow-hidden" style={{ zIndex: 1 }}>
        {/* Header */}
        <div className="px-7 pt-7 pb-5">
          <p
            className="text-xs font-medium uppercase tracking-[0.3em] mb-1"
            style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}
          >
            Tarjeta de Fidelidad
          </p>
          <h1
            className="shimmer-text text-4xl font-semibold leading-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {SALON_NAME}
          </h1>
          <p
            className="mt-3 text-lg font-light"
            style={{ color: 'var(--cream)', fontFamily: 'var(--font-display)', fontStyle: 'italic' }}
          >
            {client.name ?? client.phone}
          </p>
        </div>

        {/* Progress bar */}
        <div className="px-7 mb-5">
          <div className="flex justify-between mb-1.5">
            <span className="text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}>
              Progreso
            </span>
            <span className="text-xs font-medium" style={{ color: 'var(--gold)' }}>
              {client.stamps} / {STAMPS_REQUIRED}
            </span>
          </div>
          <div className="h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, var(--gold), var(--gold-light))',
              }}
            />
          </div>
        </div>

        {/* Stamps grid */}
        <div className="px-7 mb-5">
          <div className="grid grid-cols-4 gap-2.5">
            {Array.from({ length: STAMPS_REQUIRED }).map((_, i) => {
              const filled = i < client.stamps
              const isNew = i === newStampIndex
              return (
                <div
                  key={i}
                  className={`aspect-square rounded-full flex items-center justify-center ${isNew ? 'stamp-pop' : ''}`}
                  style={{
                    background: filled
                      ? 'linear-gradient(135deg, var(--gold), var(--gold-light))'
                      : 'rgba(255,255,255,0.05)',
                    border: filled
                      ? 'none'
                      : '1px solid rgba(201,168,76,0.25)',
                    boxShadow: filled ? '0 0 12px rgba(201,168,76,0.4)' : 'none',
                  }}
                >
                  {filled && (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16">
                      <path d="M3 8.5L6.5 12 13 5" stroke="#08011a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Free service banner */}
        {redeemable && (
          <div
            className="mx-6 mb-5 rounded-xl px-4 py-3 text-center text-sm font-medium"
            style={{
              background: 'linear-gradient(135deg, rgba(201,168,76,0.2), rgba(232,201,122,0.1))',
              border: '1px solid rgba(201,168,76,0.4)',
              color: 'var(--gold-light)',
              fontFamily: 'var(--font-display)',
              fontSize: '1rem',
            }}
          >
            ✦ ¡Servicio gratuito disponible! <br />
            <span className="text-xs font-light" style={{ fontFamily: 'var(--font-body)', opacity: 0.8 }}>
              Muestra esta pantalla a tu estilista
            </span>
          </div>
        )}

        {/* Divider */}
        <div className="mx-7 mb-5 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />

        {/* QR section */}
        <div className="flex flex-col items-center px-7 pb-7">
          <p
            className="text-xs mb-3 tracking-widest uppercase"
            style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}
          >
            Código de cliente
          </p>
          <div className="rounded-2xl p-3" style={{ background: '#fff' }}>
            <QRCode value={client.id} size={148} level="M" includeMargin={false} />
          </div>
          <p
            className="mt-3 text-xs"
            style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}
          >
            Muéstralo al llegar al salón
          </p>
        </div>
      </div>

      {/* Footer stats */}
      <div className="mt-6 text-center" style={{ zIndex: 1 }}>
        <p className="text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}>
          {client.total_stamps_earned} sellos acumulados en total
        </p>
        <button
          onClick={onLogout}
          className="mt-3 text-xs underline underline-offset-4 transition-opacity hover:opacity-60"
          style={{ color: 'var(--muted)' }}
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}
