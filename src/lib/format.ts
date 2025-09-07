import { CURRENCIES } from './constants'

export function formatCurrency(
  value: number | undefined | null,
  currency: keyof typeof CURRENCIES = 'USD',
  compact = false
): string {
  const { symbol } = CURRENCIES[currency]
  
  // Handle undefined, null, or NaN values
  if (value == null || isNaN(value)) {
    return `${symbol}0.00`
  }
  
  if (compact && Math.abs(value) >= 1000000) {
    return `${symbol}${(value / 1000000).toFixed(1)}M`
  }
  
  if (compact && Math.abs(value) >= 1000) {
    return `${symbol}${(value / 1000).toFixed(1)}K`
  }
  
  return `${symbol}${value.toLocaleString()}`
}

export function formatPercent(value: number | undefined | null, decimals = 2): string {
  if (value == null || isNaN(value)) {
    return '0.00%'
  }
  return `${value.toFixed(decimals)}%`
}

export function formatNumber(value: number | undefined | null, decimals = 2): string {
  if (value == null || isNaN(value)) {
    return '0.00'
  }
  return value.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function formatTimestamp(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString()
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString()
}

export function formatRelativeTime(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  
  if (seconds < 60) return `${seconds}s ago`
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  
  return formatDate(timestamp)
}
