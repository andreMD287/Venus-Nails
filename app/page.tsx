'use client'

import { useEffect, useState } from 'react'
import PhoneForm from '@/components/PhoneForm'
import StampCard from '@/components/StampCard'
import { createClient } from '@/lib/supabase'

interface Client {
  id: string
  phone: string
  name: string | null
  stamps: number
  total_stamps_earned: number
}

export default function Home() {
  const [client, setClient] = useState<Client | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }

    const savedId = localStorage.getItem('vn_client_id')
    if (!savedId) {
      setLoading(false)
      return
    }

    const supabase = createClient()
    supabase
      .from('clients')
      .select('*')
      .eq('id', savedId)
      .single()
      .then(({ data }) => {
        if (data) setClient(data)
        else localStorage.removeItem('vn_client_id')
        setLoading(false)
      })
  }, [])

  function handleLogout() {
    localStorage.removeItem('vn_client_id')
    setClient(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-purple-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!client) {
    return <PhoneForm onClientFound={setClient} />
  }

  return <StampCard client={client} onLogout={handleLogout} />
}
