'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Plus } from 'lucide-react'
import { useDashboardStore } from '@/state/dashboard.store'

export function AddWidgetCard() {
  const [isAdding, setIsAdding] = useState(false)
  const { addWidget } = useDashboardStore()

  const handleAddWidget = async () => {
    setIsAdding(true)
    try {
      // Add a demo widget for now
      addWidget({
        type: 'cards',
        title: 'Demo Widget',
        provider: 'alphaVantage',
        endpoint: 'topGainers',
        refreshMs: 30000,
      })
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <div className="border-2 border-dashed border-primary/50 rounded-lg p-8 flex flex-col items-center justify-center min-h-[200px] hover:border-primary/80 transition-colors">
      <div className="text-center space-y-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mx-auto">
          <Plus className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold">Add Widget</h3>
          <p className="text-sm text-muted-foreground">
            Connect to a finance API and create a custom widget
          </p>
        </div>
        <Button 
          onClick={handleAddWidget}
          disabled={isAdding}
          size="sm"
        >
          {isAdding ? 'Adding...' : 'Add Widget'}
        </Button>
      </div>
    </div>
  )
}
