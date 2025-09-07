import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Widget } from '@/types/widget'
import { financeClient } from '@/services/financeClient'
import { ApiError } from '@/types/finance'

export function useWidgetData(widget: Widget) {
  const adapter = useMemo(() => {
    try {
      return financeClient.getAdapter(widget.provider)
    } catch (error) {
      console.error('Failed to get adapter:', error)
      return null
    }
  }, [widget.provider])

  const queryKey = useMemo(() => [
    'widget-data',
    widget.id,
    widget.provider,
    widget.endpoint,
    widget.symbols,
    widget.interval,
  ], [widget.id, widget.provider, widget.endpoint, widget.symbols, widget.interval])

  const queryFn = useMemo(() => {
    if (!adapter) {
      throw new Error('No adapter available')
    }

    switch (widget.endpoint) {
      case 'quote':
        if (!widget.symbols?.[0]) {
          throw new Error('Symbol is required for quote endpoint')
        }
        return () => adapter.getQuote(widget.symbols[0])

      case 'candles':
        if (!widget.symbols?.[0] || !widget.interval) {
          throw new Error('Symbol and interval are required for candles endpoint')
        }
        return () => adapter.getCandles(widget.symbols[0], widget.interval!)

      case 'topGainers':
        return () => adapter.getTopGainers()

      case 'watchlist':
        if (!widget.symbols || widget.symbols.length === 0) {
          throw new Error('Symbols are required for watchlist endpoint')
        }
        return () => adapter.getWatchlist(widget.symbols!)

      default:
        throw new Error(`Unsupported endpoint: ${widget.endpoint}`)
    }
  }, [adapter, widget.endpoint, widget.symbols, widget.interval])

  return useQuery({
    queryKey,
    queryFn,
    enabled: !!adapter,
    refetchInterval: widget.refreshMs || 30000,
    refetchIntervalInBackground: true,
    staleTime: 10000, // 10 seconds
    retry: (failureCount, error) => {
      const apiError = error as ApiError
      if (apiError.code === 'RATE_LIMIT') {
        return false // Don't retry on rate limit
      }
      return failureCount < 3
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  })
}
