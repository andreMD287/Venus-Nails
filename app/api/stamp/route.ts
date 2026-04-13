import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase-server'

function isAdminRequest(request: NextRequest): boolean {
  const cookie = request.cookies.get('admin_session')
  return cookie?.value === 'authenticated'
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { clientId, action } = await request.json()

  if (!clientId || !['stamp', 'redeem'].includes(action)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const supabase = createServiceClient()
  const stampsRequired = parseInt(process.env.STAMPS_REQUIRED ?? '8', 10)

  // Fetch current client
  const { data: client, error: fetchError } = await supabase
    .from('clients')
    .select('id, stamps, total_stamps_earned')
    .eq('id', clientId)
    .single()

  if (fetchError || !client) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 })
  }

  let newStamps: number
  let newTotal: number

  if (action === 'stamp') {
    newStamps = client.stamps + 1
    newTotal = client.total_stamps_earned + 1
  } else {
    // redeem: reset stamps to 0
    newStamps = 0
    newTotal = client.total_stamps_earned
  }

  const { error: updateError } = await supabase
    .from('clients')
    .update({ stamps: newStamps, total_stamps_earned: newTotal })
    .eq('id', clientId)

  if (updateError) {
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }

  // Record the event
  await supabase.from('stamp_events').insert({
    client_id: clientId,
    type: action,
  })

  return NextResponse.json({
    ok: true,
    stamps: newStamps,
    total_stamps_earned: newTotal,
    stampsRequired,
    redeemable: newStamps >= stampsRequired,
  })
}
