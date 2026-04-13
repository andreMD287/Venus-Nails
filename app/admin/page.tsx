'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import QRScanner from '@/components/QRScanner'
import ClientList from '@/components/ClientList'
import { createClient } from '@/lib/supabase'

interface Client {
  id: string
  phone: string
  name: string | null
  stamps: number
  total_stamps_earned: number
}

const STAMPS_REQUIRED = parseInt(process.env.NEXT_PUBLIC_STAMPS_REQUIRED ?? '8', 10)

export default function AdminPage() {
  const router = useRouter()
  const [scanning, setScanning] = useState(false)
  const [scannedClient, setScannedClient] = useState<Client | null>(null)
  const [loadingAction, setLoadingAction] = useState(false)
  const [message, setMessage] = useState('')
  const [tab, setTab] = useState<'scanner' | 'clients'>('scanner')

  const handleScan = useCallback(async (qrValue: string) => {
    if (loadingAction || scannedClient) return
    setScanning(false)
    const supabase = createClient()
    const { data } = await supabase.from('clients').select('*').eq('id', qrValue.trim()).single()
    if (data) setScannedClient(data)
    else setMessage('QR no reconocido.')
  }, [loadingAction, scannedClient])

  async function handleAction(action: 'stamp' | 'redeem') {
    if (!scannedClient) return
    setLoadingAction(true)
    setMessage('')
    const res = await fetch('/api/stamp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientId: scannedClient.id, action }),
    })
    const data = await res.json()
    if (res.ok) {
      setMessage(action === 'stamp'
        ? `Sello agregado — ${data.stamps} / ${STAMPS_REQUIRED}`
        : 'Servicio canjeado. Sellos reiniciados.')
    } else {
      setMessage('Error al procesar la acción.')
    }
    setScannedClient(null)
    setLoadingAction(false)
  }

  async function handleLogout() {
    await fetch('/api/admin-logout', { method: 'POST' })
    router.push('/admin/login')
  }

  const redeemable = scannedClient ? scannedClient.stamps >= STAMPS_REQUIRED : false

  return (
    <div
      className="min-h-screen p-5"
      style={{ background: 'radial-gradient(ellipse at top, #1a073a 0%, #08011a 60%)' }}
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(139,127,255,0.1) 0%, transparent 70%)', filter: 'blur(50px)' }}
      />

      <div className="max-w-sm mx-auto" style={{ zIndex: 1, position: 'relative' }}>

        {/* Header */}
        <div className="flex items-center justify-between pt-3 mb-8">
          <div>
            <p className="text-xs tracking-[0.25em] uppercase" style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}>
              Acceso estilista
            </p>
            <h1 className="shimmer-text text-2xl font-medium mt-0.5" style={{ fontFamily: 'var(--font-display)' }}>
              Panel
            </h1>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs underline underline-offset-4 transition-opacity hover:opacity-60"
            style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}
          >
            Salir
          </button>
        </div>

        {/* Tabs */}
        <div
          className="flex mb-6 rounded-lg overflow-hidden"
          style={{ border: '1px solid rgba(255,255,255,0.08)' }}
        >
          {(['scanner', 'clients'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 py-2.5 text-xs tracking-widest uppercase transition-all"
              style={{
                fontFamily: 'var(--font-body)',
                background: tab === t ? 'rgba(201,168,76,0.12)' : 'transparent',
                color: tab === t ? 'var(--gold)' : 'var(--muted)',
                borderBottom: tab === t ? '1px solid var(--gold)' : '1px solid transparent',
              }}
            >
              {t === 'scanner' ? 'Escanear QR' : 'Clientas'}
            </button>
          ))}
        </div>

        {tab === 'scanner' && (
          <div>
            {/* Feedback message */}
            {message && (
              <div
                className="rounded-xl px-4 py-3 mb-5 text-sm text-center"
                style={{
                  background: 'rgba(201,168,76,0.08)',
                  border: '1px solid rgba(201,168,76,0.3)',
                  color: 'var(--gold-light)',
                  fontFamily: 'var(--font-body)',
                }}
              >
                {message}
              </div>
            )}

            {/* Scanned client card */}
            {scannedClient && (
              <div className="card-luxury mb-5 p-5">
                <p
                  className="text-2xl font-medium"
                  style={{ color: 'var(--cream)', fontFamily: 'var(--font-display)' }}
                >
                  {scannedClient.name ?? '—'}
                </p>
                <p className="text-xs mt-1 mb-4" style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}>
                  {scannedClient.phone}
                </p>

                {/* Mini stamp progress */}
                <div className="flex items-center gap-3 mb-1">
                  <div className="flex-1 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min((scannedClient.stamps / STAMPS_REQUIRED) * 100, 100)}%`,
                        background: 'linear-gradient(90deg, var(--gold), var(--gold-light))',
                      }}
                    />
                  </div>
                  <span className="text-xs font-medium" style={{ color: 'var(--gold)', fontFamily: 'var(--font-body)' }}>
                    {scannedClient.stamps}/{STAMPS_REQUIRED}
                  </span>
                </div>

                {redeemable && (
                  <p className="text-xs mb-4" style={{ color: 'var(--gold)', fontFamily: 'var(--font-body)' }}>
                    ✦ Tiene un servicio gratuito disponible
                  </p>
                )}

                <div className="flex gap-2 mt-5">
                  <button
                    onClick={() => handleAction('stamp')}
                    disabled={loadingAction}
                    className="flex-1 py-3 text-xs tracking-widest uppercase font-medium transition-opacity disabled:opacity-40"
                    style={{
                      background: 'linear-gradient(135deg, var(--gold), var(--gold-light))',
                      color: '#08011a',
                      borderRadius: '0.5rem',
                      fontFamily: 'var(--font-body)',
                    }}
                  >
                    + Sello
                  </button>

                  {redeemable && (
                    <button
                      onClick={() => { if (confirm('¿Confirmar canje del servicio gratuito?')) handleAction('redeem') }}
                      disabled={loadingAction}
                      className="flex-1 py-3 text-xs tracking-widest uppercase font-medium transition-opacity disabled:opacity-40"
                      style={{
                        background: 'rgba(201,168,76,0.15)',
                        border: '1px solid var(--gold)',
                        color: 'var(--gold)',
                        borderRadius: '0.5rem',
                        fontFamily: 'var(--font-body)',
                      }}
                    >
                      Canjear
                    </button>
                  )}

                  <button
                    onClick={() => setScannedClient(null)}
                    className="px-4 py-3 text-xs tracking-widest uppercase transition-opacity hover:opacity-60"
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: 'var(--muted)',
                      borderRadius: '0.5rem',
                      fontFamily: 'var(--font-body)',
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            {/* Scanner toggle */}
            {!scannedClient && (
              <>
                <button
                  onClick={() => setScanning((s) => !s)}
                  className="w-full py-4 text-xs tracking-widest uppercase font-medium mb-4 transition-opacity hover:opacity-80"
                  style={{
                    background: scanning ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, var(--gold), var(--gold-light))',
                    color: scanning ? 'var(--muted)' : '#08011a',
                    border: scanning ? '1px solid rgba(255,255,255,0.1)' : 'none',
                    borderRadius: '0.5rem',
                    fontFamily: 'var(--font-body)',
                  }}
                >
                  {scanning ? '✕ Detener escáner' : '◎ Abrir escáner QR'}
                </button>

                {scanning && (
                  <div
                    className="rounded-2xl overflow-hidden"
                    style={{ border: '1px solid rgba(201,168,76,0.2)' }}
                  >
                    <QRScanner onScan={handleScan} active={scanning} />
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {tab === 'clients' && <ClientList />}
      </div>
    </div>
  )
}
