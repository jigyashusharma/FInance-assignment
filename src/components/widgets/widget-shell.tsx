'use client'

import { useState } from 'react'
import { Widget } from '@/types/widget'
import { Button } from '@/components/ui/Button'
import { MoreHorizontal, Settings, Trash2, Copy, RefreshCw } from 'lucide-react'
import { useDashboardStore } from '@/state/dashboard.store'
import { CardsWidget } from './cards-widget'
import { TableWidget } from './table-widget'
import { ChartWidget } from './chart-widget'
import { WidgetConfigDrawer } from './widget-config-drawer'
import { formatRelativeTime } from '@/lib/format'

interface WidgetShellProps {
  widget: Widget
}

export function WidgetShell({ widget }: WidgetShellProps) {
  const [isConfigOpen, setIsConfigOpen] = useState(false)
  const { removeWidget, duplicateWidget, updateWidget } = useDashboardStore()

  const handleRemove = () => {
    if (confirm('Are you sure you want to remove this widget?')) {
      removeWidget(widget.id)
    }
  }

  const handleDuplicate = () => {
    duplicateWidget(widget.id)
  }

  const handleRefresh = () => {
    updateWidget(widget.id, { lastUpdated: Date.now() })
  }

  const renderWidgetContent = () => {
    switch (widget.type) {
      case 'cards':
        return <CardsWidget widget={widget} />
      case 'table':
        return <TableWidget widget={widget} />
      case 'chart':
        return <ChartWidget widget={widget} />
      default:
        return (
          <div className="flex items-center justify-center h-32 text-muted-foreground">
            Unknown widget type: {widget.type}
          </div>
        )
    }
  }

  return (
    <div className="bg-card border rounded-lg shadow-sm">
      {/* Widget Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center space-x-2">
          <h3 className="font-semibold">{widget.title}</h3>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
            {Math.round((widget.refreshMs || 30000) / 1000)}s
          </span>
        </div>
        
        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRefresh}
            className="h-8 w-8"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDuplicate}
            className="h-8 w-8"
          >
            <Copy className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsConfigOpen(true)}
            className="h-8 w-8"
          >
            <Settings className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRemove}
            className="h-8 w-8 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Widget Content */}
      <div className="p-4">
        {renderWidgetContent()}
      </div>

      {/* Widget Footer */}
      {widget.lastUpdated && (
        <div className="px-4 pb-2">
          <p className="text-xs text-muted-foreground">
            Last updated: {formatRelativeTime(widget.lastUpdated)}
          </p>
        </div>
      )}

      {/* Config Drawer */}
      <WidgetConfigDrawer
        widget={isConfigOpen ? widget : null}
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
      />
    </div>
  )
}
