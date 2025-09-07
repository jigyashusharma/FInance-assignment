'use client'

import { useEffect } from 'react'
import { Navbar } from './navbar'
import { WidgetGrid } from './widgets/widget-grid'
import { useDashboardStore } from '@/state/dashboard.store'

export function Dashboard() {
  const { loadFromStorage } = useDashboardStore()

  useEffect(() => {
    // Load saved dashboard state on mount
    loadFromStorage()
  }, [loadFromStorage])

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-6">
        <WidgetGrid />
      </main>
    </div>
  )
}
