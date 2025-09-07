'use client'

import { useState } from 'react'
import { Widget } from '@/types/widget'
import { useWidgetData } from '@/hooks/useWidgetData'
import { Skeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'
import { formatCurrency } from '@/lib/format'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ComposedChart,
  Bar
} from 'recharts'

interface ChartWidgetProps {
  widget: Widget
}

export function ChartWidget({ widget }: ChartWidgetProps) {
  const [chartType, setChartType] = useState<'line' | 'candlestick'>('line')
  const { data, isLoading, error } = useWidgetData(widget)

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex space-x-2">
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-20" />
        </div>
        <Skeleton className="h-64 w-full" />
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

  const chartData = data.map((candle) => ({
    ...candle,
    date: new Date(candle.ts).toLocaleDateString(),
    time: new Date(candle.ts).toLocaleTimeString(),
  }))

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-card border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{data.date}</p>
          {chartType === 'candlestick' ? (
            <div className="space-y-1 text-sm">
              <p>Open: {formatCurrency(data.open, widget.format?.currency || 'USD')}</p>
              <p>High: {formatCurrency(data.high, widget.format?.currency || 'USD')}</p>
              <p>Low: {formatCurrency(data.low, widget.format?.currency || 'USD')}</p>
              <p>Close: {formatCurrency(data.close, widget.format?.currency || 'USD')}</p>
              <p>Volume: {data.volume.toLocaleString()}</p>
            </div>
          ) : (
            <div className="space-y-1 text-sm">
              <p>Price: {formatCurrency(data.close, widget.format?.currency || 'USD')}</p>
              <p>Volume: {data.volume.toLocaleString()}</p>
            </div>
          )}
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-4">
      {/* Chart Type Toggle */}
      <div className="flex space-x-2">
        <Button
          variant={chartType === 'line' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setChartType('line')}
        >
          Line
        </Button>
        <Button
          variant={chartType === 'candlestick' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setChartType('candlestick')}
        >
          Candlestick
        </Button>
      </div>

      {/* Chart */}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'line' ? (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => formatCurrency(value, widget.format?.currency || 'USD', true)}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="close" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          ) : (
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => formatCurrency(value, widget.format?.currency || 'USD', true)}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="close"
                fill="hsl(var(--primary))"
                stroke="hsl(var(--primary))"
              />
            </ComposedChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Chart Info */}
      <div className="text-sm text-muted-foreground">
        Showing {chartData.length} data points
      </div>
    </div>
  )
}
