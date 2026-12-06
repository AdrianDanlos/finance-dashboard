import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth'
import { NextResponse } from 'next/server'
import type { PlannerTargetUpdate } from '@/types/database'
import {
  mapPlannerDbError,
  normalizePlannerUpdate,
  validatePlannerTargetFields,
} from '@/lib/planner-validation'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const body: PlannerTargetUpdate = await request.json()
  const validationError = validatePlannerTargetFields(body)
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 })
  }

  if (body.asset_type === undefined && body.percentage === undefined) {
    return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
  }

  const payload = normalizePlannerUpdate(body)
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('planner_targets')
    .update(payload)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return NextResponse.json(
      { error: mapPlannerDbError(error.message) },
      { status: error.code === '23505' ? 409 : 500 }
    )
  }

  return NextResponse.json(data)
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const supabase = await createClient()

  const { error } = await supabase.from('planner_targets').delete().eq('id', id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}