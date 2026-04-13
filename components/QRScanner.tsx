'use client'

import { useEffect, useRef, useState } from 'react'

interface QRScannerProps {
  onScan: (result: string) => void
  active: boolean
}

export default function QRScanner({ onScan, active }: QRScannerProps) {
  const scannerRef = useRef<unknown>(null)
  const elementId = 'qr-reader'
  const [error, setError] = useState('')

  useEffect(() => {
    if (!active) return

    let mounted = true

    async function startScanner() {
      const { Html5QrcodeScanner } = await import('html5-qrcode')
      if (!mounted) return

      const scanner = new Html5QrcodeScanner(
        elementId,
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      )

      scanner.render(
        (decodedText: string) => {
          onScan(decodedText)
        },
        (errorMessage: string) => {
          // Suppress per-frame errors
          void errorMessage
        }
      )

      scannerRef.current = scanner
    }

    startScanner().catch(() => {
      setError('No se pudo acceder a la cámara.')
    })

    return () => {
      mounted = false
      if (scannerRef.current) {
        const s = scannerRef.current as { clear: () => Promise<void> }
        s.clear().catch(() => {})
        scannerRef.current = null
      }
    }
  }, [active, onScan])

  if (error) {
    return (
      <div className="text-center py-8 text-red-500 text-sm">{error}</div>
    )
  }

  return <div id={elementId} className="w-full" />
}
