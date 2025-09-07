'use client'

import { Widget } from '@/types/widget'
import { useWidgetData } from '@/hooks/useWidgetData'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatCurrency, formatPercent } from '@/lib/format'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface CardsWidgetProps {
  widget: Widget
}

export function CardsWidget({ widget }: CardsWidgetProps) {
  const { data, isLoading, error } = useWidgetData(widget)

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center space-x-3">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-12" />
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-destructive text-sm">
          Error loading data: {error.message}
        </p>
      </div>
    )
  }

  if (!data || !Array.isArray(data)) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground text-sm">No data available</p>
      </div>
    )
  }

  const stocks = data.slice(0, 5) // Show top 5

  return (
    <div className="space-y-3">
      {stocks.map((stock, index) => {
        // Handle undefined or missing properties
        const price = stock?.price || 0
        const open = stock?.open || 0
        const volume = stock?.volume || 0
        const symbol = stock?.symbol || 'N/A'
        
        const change = price - open
        const changePercent = open !== 0 ? (change / open) * 100 : 0
        const isPositive = change >= 0

        return (
          <div key={symbol} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                <span className="text-xs font-medium text-primary">
                  {index + 1}
                </span>
              </div>
              <div>
                <p className="font-medium text-sm">{symbol}</p>
                <p className="text-xs text-muted-foreground">
                  Vol: {volume.toLocaleString()}
                </p>
              </div>
            </div>
            
            <div className="text-right">
              <p className="font-medium">
                {formatCurrency(price, widget.format?.currency || 'USD')}
              </p>
              <div className={`flex items-center text-xs ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {isPositive ? (
                  <TrendingUp className="h-3 w-3 mr-1" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1" />
                )}
                {formatPercent(Math.abs(changePercent))}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
