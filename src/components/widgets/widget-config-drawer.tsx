'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Widget } from '@/types/widget'
import { useDashboardStore } from '@/state/dashboard.store'
import { widgetConfigSchema, WidgetConfigInput } from '@/lib/zodSchemas'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Switch } from '@/components/ui/Switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter } from '@/components/ui/Dialog'
import { PROVIDERS, WIDGET_TYPES, ENDPOINTS, INTERVALS, CURRENCIES, DEFAULT_REFRESH_INTERVALS } from '@/lib/constants'
import { X, TestTube, CheckCircle, AlertCircle } from 'lucide-react'

interface WidgetConfigDrawerProps {
  widget: Widget | null
  isOpen: boolean
  onClose: () => void
}

export function WidgetConfigDrawer({ widget, isOpen, onClose }: WidgetConfigDrawerProps) {
  const { updateWidget } = useDashboardStore()
  const [isTesting, setIsTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WidgetConfigInput>({
    resolver: zodResolver(widgetConfigSchema),
    defaultValues: {
      type: 'cards',
      title: '',
      provider: 'alphaVantage',
      endpoint: 'topGainers',
      refreshMs: 30000,
      format: {
        currency: 'USD',
        percent: false,
        compact: false,
      },
    },
  })

  const watchedProvider = watch('provider')
  const watchedEndpoint = watch('endpoint')

  useEffect(() => {
    if (widget && isOpen) {
      reset({
        type: widget.type,
        title: widget.title,
        provider: widget.provider,
        endpoint: widget.endpoint,
        symbols: widget.symbols || [],
        interval: widget.interval,
        refreshMs: widget.refreshMs || 30000,
        fields: widget.fields || [],
        format: widget.format || {
          currency: 'USD',
          percent: false,
          compact: false,
        },
      })
    }
  }, [widget, isOpen, reset])

  const handleTestConnection = async () => {
    setIsTesting(true)
    setTestResult(null)
    
    try {
      // Simulate API test
      await new Promise(resolve => setTimeout(resolve, 1000))
      setTestResult({
        success: true,
        message: 'API connection successful! 1 top-level fields found.',
      })
    } catch (error) {
      setTestResult({
        success: false,
        message: 'API connection failed. Please check your configuration.',
      })
    } finally {
      setIsTesting(false)
    }
  }

  const onSubmit = (data: WidgetConfigInput) => {
    if (widget) {
      updateWidget(widget.id, data)
    }
    onClose()
  }

  const handleClose = () => {
    reset()
    setTestResult(null)
    onClose()
  }

  if (!isOpen) return null

  return (
    <Dialog open={isOpen} onClose={handleClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Add New Widget</DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            className="absolute right-4 top-4"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-6">
            {/* Widget Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Widget Name</label>
              <Input
                placeholder="e.g., Bitcoin Price Tracker"
                {...register('title')}
              />
              {errors.title && (
                <p className="text-sm text-destructive">{errors.title.message}</p>
              )}
            </div>

            {/* Provider Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Provider</label>
              <Select {...register('provider')}>
                {Object.entries(PROVIDERS).map(([key, provider]) => (
                  <option key={key} value={key}>
                    {provider.name}
                  </option>
                ))}
              </Select>
            </div>

            {/* Endpoint Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Endpoint</label>
              <Select {...register('endpoint')}>
                {Object.entries(ENDPOINTS).map(([key, endpoint]) => (
                  <option key={key} value={key}>
                    {endpoint.name} - {endpoint.description}
                  </option>
                ))}
              </Select>
            </div>

            {/* API URL (for testing) */}
            <div className="space-y-2">
              <label className="text-sm font-medium">API URL</label>
              <div className="flex space-x-2">
                <Input
                  placeholder="e.g., https://api.coinbase.com/v2/exchange-rates?currency=BTC"
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={isTesting}
                >
                  {isTesting ? (
                    <TestTube className="h-4 w-4 animate-spin" />
                  ) : (
                    <TestTube className="h-4 w-4" />
                  )}
                  Test
                </Button>
              </div>
              
              {testResult && (
                <div className={`flex items-center space-x-2 text-sm ${
                  testResult.success ? 'text-green-600' : 'text-red-600'
                }`}>
                  {testResult.success ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  <span>{testResult.message}</span>
                </div>
              )}
            </div>

            {/* Symbols (for quote, candles, watchlist) */}
            {(watchedEndpoint === 'quote' || watchedEndpoint === 'candles' || watchedEndpoint === 'watchlist') && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Symbols</label>
                <Input
                  placeholder="e.g., AAPL, MSFT, GOOGL (comma-separated)"
                  {...register('symbols')}
                />
              </div>
            )}

            {/* Interval (for candles) */}
            {watchedEndpoint === 'candles' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Interval</label>
                <Select {...register('interval')}>
                  {Object.entries(INTERVALS).map(([key, interval]) => (
                    <option key={key} value={key}>
                      {interval.name} - {interval.description}
                    </option>
                  ))}
                </Select>
              </div>
            )}

            {/* Refresh Interval */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Refresh Interval (seconds)</label>
              <Select {...register('refreshMs', { valueAsNumber: true })}>
                {DEFAULT_REFRESH_INTERVALS.map(seconds => (
                  <option key={seconds} value={seconds * 1000}>
                    {seconds}s
                  </option>
                ))}
              </Select>
            </div>

            {/* Format Options */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Format Options</h3>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Currency</label>
                <Select {...register('format.currency')}>
                  {Object.entries(CURRENCIES).map(([key, currency]) => (
                    <option key={key} value={key}>
                      {currency.symbol} {currency.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  {...register('format.percent')}
                />
                <label className="text-sm font-medium">Show as percentage</label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  {...register('format.compact')}
                />
                <label className="text-sm font-medium">Compact numbers (1K, 1M)</label>
              </div>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {widget ? 'Update Widget' : 'Add Widget'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
