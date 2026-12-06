import type { PlannerTargetInsert, PlannerTargetUpdate } from '@/types/database'

export function validatePlannerTargetFields(
  body: PlannerTargetInsert | PlannerTargetUpdate
): string | null {
  if ('asset_type' in body && body.asset_type !== undefined) {
    if (typeof body.asset_type !== 'string' || !body.asset_type.trim()) {
      return 'Asset type is required'
    }
  }

  if ('percentage' in body && body.percentage !== undefined) {
    const percentage = Number(body.percentage)
    if (Number.isNaN(percentage) || percentage <= 0 || percentage > 100) {
      return 'Percentage must be greater than 0 and at most 100'
    }
  }

  return null
}

export function normalizePlannerInsert(body: PlannerTargetInsert): PlannerTargetInsert {
  return {
    asset_type: body.asset_type.trim(),
    percentage: Number(body.percentage),
  }
}

export function normalizePlannerUpdate(body: PlannerTargetUpdate): PlannerTargetUpdate {
  const update: PlannerTargetUpdate = {}
  if (body.asset_type !== undefined) {
    update.asset_type = body.asset_type.trim()
  }
  if (body.percentage !== undefined) {
    update.percentage = Number(body.percentage)
  }
  return update
}

export function mapPlannerDbError(message: string): string {
  if (message.includes('planner_targets_asset_type_key')) {
    return 'An entry for this asset type already exists'
  }
  return message
}