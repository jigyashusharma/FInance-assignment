'use client'

import { useDashboardStore } from '@/state/dashboard.store'
import { WidgetShell } from './widget-shell'
import { AddWidgetCard } from './add-widget-card'

export function WidgetGrid() {
  const { widgets } = useDashboardStore()

  if (widgets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Build Your Finance Dashboard</h2>
          <p className="text-muted-foreground max-w-md">
            Create custom widgets by connecting to any finance API. Track stocks, crypto, forex, or economic indicators - all in real-time.
          </p>
        </div>
        <AddWidgetCard />
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {widgets.map((widget) => (
        <WidgetShell key={widget.id} widget={widget} />
      ))}
      <AddWidgetCard />
    </div>
  )
}
