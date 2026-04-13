'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'

interface Client {
  id: string
  phone: string
  name: string | null
  stamps: number
  total_stamps_earned: number
  created_at: string
}

const STAMPS_REQUIRED = parseInt(process.env.NEXT_PUBLIC_STAMPS_REQUIRED ?? '8', 10)

export default function ClientList() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.from('clients').select('*').order('created_at', { ascending: false })
      .then(({ data }) => {
        setClients(data ?? [])
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <p className="text-center py-10 text-xs tracking-widest uppercase"
        style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}>
        Cargando...
      </p>
    )
  }

  if (clients.length === 0) {
    return (
      <p className="text-center py-10 text-xs tracking-widest uppercase"
        style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}>
        Sin clientas registradas
      </p>
    )
  }

  return (
    <div className="space-y-3 mt-2">
      {clients.map((client) => {
        const pct = Math.min((client.stamps / STAMPS_REQUIRED) * 100, 100)
        const redeemable = client.stamps >= STAMPS_REQUIRED
        return (
          <div
            key={client.id}
            className="rounded-xl px-4 py-4"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: redeemable
                ? '1px solid rgba(201,168,76,0.5)'
                : '1px solid rgba(255,255,255,0.07)',
            }}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p
                  className="text-lg font-medium leading-tight"
                  style={{ color: 'var(--cream)', fontFamily: 'var(--font-display)' }}
                >
                  {client.name ?? '—'}
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}>
                  {client.phone}
                </p>
              </div>
              <div className="text-right">
                <p
                  className="text-sm font-medium"
                  style={{ color: redeemable ? 'var(--gold)' : 'var(--cream)', fontFamily: 'var(--font-body)' }}
                >
                  {client.stamps}/{STAMPS_REQUIRED}
                </p>
                {redeemable && (
                  <p className="text-xs mt-0.5" style={{ color: 'var(--gold)', fontFamily: 'var(--font-body)' }}>
                    ✦ Premio
                  </p>
                )}
              </div>
            </div>

            {/* Progress bar */}
            <div className="h-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  background: redeemable
                    ? 'linear-gradient(90deg, var(--gold), var(--gold-light))'
                    : 'rgba(201,168,76,0.5)',
                }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
