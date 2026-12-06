import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth'
import { NextResponse } from 'next/server'
import type { PlannerTargetInsert } from '@/types/database'
import {
  mapPlannerDbError,
  normalizePlannerInsert,
  validatePlannerTargetFields,
} from '@/lib/planner-validation'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('planner_targets')
    .select('*')
    .order('percentage', { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body: PlannerTargetInsert = await request.json()
  if (body.asset_type === undefined || body.percentage === undefined) {
    return NextResponse.json(
      { error: 'Asset type and percentage are required' },
      { status: 400 }
    )
  }
  const validationError = validatePlannerTargetFields(body)
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 })
  }

  const payload = normalizePlannerInsert(body)
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('planner_targets')
    .insert([payload])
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