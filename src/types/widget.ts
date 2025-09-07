import { Provider, Endpoint, Interval, Currency } from './finance'

export type WidgetType = 'table' | 'cards' | 'chart'

export interface WidgetConfig {
  id: string
  type: WidgetType
  title: string
  provider: Provider
  endpoint: Endpoint
  symbols?: string[]
  interval?: Interval
  refreshMs?: number
  fields?: string[]
  format?: {
    currency?: Currency
    percent?: boolean
    compact?: boolean
  }
}

export interface Widget extends WidgetConfig {
  position: {
    x: number
    y: number
    w: number
    h: number
  }
  lastUpdated?: number
  isLoading?: boolean
  error?: string
}

export interface DashboardState {
  widgets: Widget[]
  layout: {
    cols: number
    rowHeight: number
    margin: [number, number]
  }
  settings: {
    theme: 'light' | 'dark' | 'system'
    defaultProvider: Provider
    defaultRefreshMs: number
  }
}
