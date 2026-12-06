'use client'

import { useEffect, useState, useRef } from 'react'
import { toast } from 'react-hot-toast'
import Nav from '@/components/nav'
import AssetAllocationChart from '@/components/asset-allocation-chart'
import { plannerTargetsToAllocation, formatPercentage } from '@/lib/utils'
import type { PlannerTarget } from '@/types/database'

export default function PlannerPage() {
  const [targets, setTargets] = useState<PlannerTarget[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    asset_type: '',
    percentage: '',
  })
  const [error, setError] = useState<string | null>(null)
  const assetTypeInputRef = useRef<HTMLInputElement>(null)

  const fetchTargets = async () => {
    try {
      const res = await fetch('/api/planner')
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch targets')
      }
      setTargets(data)
    } catch (err) {
      console.error('Failed to fetch planner targets:', err)
      toast.error('Failed to load planner targets')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTargets()
  }, [])

  useEffect(() => {
    if (!editingId && assetTypeInputRef.current) {
      assetTypeInputRef.current.focus()
    }
  }, [editingId])

  const totalPercentage = targets.reduce((sum, t) => sum + Number(t.percentage), 0)
  const allocation = plannerTargetsToAllocation(targets)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const percentage = parseFloat(formData.percentage)
    if (isNaN(percentage) || percentage <= 0 || percentage > 100) {
      setError('Percentage must be greater than 0 and at most 100')
      return
    }

    if (!formData.asset_type.trim()) {
      setError('Asset type is required')
      return
    }

    const payload = {
      asset_type: formData.asset_type.trim(),
      percentage,
    }

    try {
      const response = editingId
        ? await fetch(`/api/planner/${editingId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/planner', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })

      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.error || 'Failed to save target')
      }

      setFormData({ asset_type: '', percentage: '' })
      setEditingId(null)
      setError(null)
      fetchTargets()

      toast.success(editingId ? 'Target updated' : 'Target added')

      if (!editingId && assetTypeInputRef.current) {
        setTimeout(() => assetTypeInputRef.current?.focus(), 100)
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save target'
      setError(message)
      toast.error(message)
    }
  }

  const handleEdit = (target: PlannerTarget) => {
    setEditingId(target.id)
    setFormData({
      asset_type: target.asset_type,
      percentage: target.percentage.toString(),
    })
    setError(null)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this target?')) return

    try {
      const response = await fetch(`/api/planner/${id}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('Failed to delete target')
      }
      fetchTargets()
      toast.success('Target deleted')
    } catch (err) {
      console.error('Failed to delete target:', err)
      toast.error('Failed to delete target')
    }
  }

  const handleCancel = () => {
    setEditingId(null)
    setFormData({ asset_type: '', percentage: '' })
    setError(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50">
        <Nav entryCount={0} />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-zinc-600">Loading...</p>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <Nav entryCount={targets.length} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-zinc-900">Planner</h1>
          <p className="mt-2 text-sm text-zinc-600">
            Set your target allocation by asset type
          </p>
        </div>

        <div className="mb-6 rounded-lg border border-zinc-200 bg-white p-4 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900">
            {editingId ? 'Edit Target' : 'Add Target'}
          </h2>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="asset_type" className="block text-sm font-medium text-zinc-700 mb-2">
                Asset Type
              </label>
              <input
                ref={assetTypeInputRef}
                id="asset_type"
                type="text"
                value={formData.asset_type}
                onChange={(e) => setFormData({ ...formData, asset_type: e.target.value })}
                required
                className="w-full rounded-md border border-zinc-300 px-3 py-2.5 sm:py-2 text-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500"
                placeholder="e.g., cash, crypto, stocks"
              />
            </div>
            <div>
              <label htmlFor="percentage" className="block text-sm font-medium text-zinc-700 mb-2">
                Target %
              </label>
              <input
                id="percentage"
                type="number"
                step="0.1"
                min="0.1"
                max="100"
                value={formData.percentage}
                onChange={(e) => {
                  setFormData({ ...formData, percentage: e.target.value })
                  setError(null)
                }}
                required
                className="w-full rounded-md border border-zinc-300 px-3 py-2.5 sm:py-2 text-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500"
                placeholder="0.0"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="w-full rounded-md bg-zinc-900 px-4 py-2.5 sm:py-2 text-sm font-medium text-white hover:bg-zinc-800 transition-colors touch-manipulation cursor-pointer"
              >
                {editingId ? 'Update' : 'Add'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="w-full rounded-md border border-zinc-300 px-4 py-2.5 sm:py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors touch-manipulation cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <p className="mt-4 text-sm text-zinc-700">
            Total: <span className="font-semibold">{formatPercentage(totalPercentage)}</span>
            {Math.abs(totalPercentage - 100) > 0.05 && targets.length > 0 && (
              <span className="ml-2 text-amber-700">(does not equal 100%)</span>
            )}
          </p>
        </div>

        <div className="mb-8 rounded-lg border border-zinc-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-zinc-200 bg-zinc-50">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-700">
                    Asset Type
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-700">
                    Target %
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-zinc-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 bg-white">
                {targets.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 sm:px-6 py-8 text-center text-sm text-zinc-500">
                      No targets yet. Add your first target above.
                    </td>
                  </tr>
                ) : (
                  targets.map((target) => (
                    <tr key={target.id} className="hover:bg-zinc-50 transition-colors">
                      <td className="whitespace-nowrap px-4 sm:px-6 py-4 text-sm text-zinc-900">
                        {target.asset_type}
                      </td>
                      <td className="whitespace-nowrap px-4 sm:px-6 py-4 text-sm font-medium text-zinc-900">
                        {formatPercentage(Number(target.percentage))}
                      </td>
                      <td className="whitespace-nowrap px-4 sm:px-6 py-4 text-right text-sm font-medium">
                        <div className="flex justify-end gap-2 sm:gap-3">
                          <button
                            type="button"
                            onClick={() => handleEdit(target)}
                            className="text-zinc-600 hover:text-zinc-900 transition-colors touch-manipulation min-h-[44px] min-w-[44px] px-2 sm:px-0 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(target.id)}
                            className="text-red-600 hover:text-red-900 transition-colors touch-manipulation min-h-[44px] min-w-[44px] px-2 sm:px-0 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="w-full sm:max-w-5xl">
          <AssetAllocationChart
            data={allocation}
            hideAmounts
            title="Target allocation"
          />
        </div>
      </main>
    </div>
  )
}