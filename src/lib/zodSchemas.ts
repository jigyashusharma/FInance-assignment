import { z } from 'zod'

export const widgetConfigSchema = z.object({
  id: z.string(),
  type: z.enum(['table', 'cards', 'chart']),
  title: z.string().min(1, 'Title is required'),
  provider: z.enum(['alphaVantage', 'finnhub', 'indianApi']),
  endpoint: z.enum(['quote', 'candles', 'topGainers', 'watchlist']),
  symbols: z.array(z.string()).optional(),
  interval: z.enum(['1D', '1W', '1M']).optional(),
  refreshMs: z.number().min(1000, 'Refresh interval must be at least 1 second'),
  fields: z.array(z.string()).optional(),
  format: z
    .object({
      currency: z.enum(['INR', 'USD']).optional(),
      percent: z.boolean().optional(),
      compact: z.boolean().optional(),
    })
    .optional(),
})

export const widgetSchema = widgetConfigSchema.extend({
  position: z.object({
    x: z.number(),
    y: z.number(),
    w: z.number(),
    h: z.number(),
  }),
  lastUpdated: z.number().optional(),
  isLoading: z.boolean().optional(),
  error: z.string().optional(),
})

export const dashboardStateSchema = z.object({
  widgets: z.array(widgetSchema),
  layout: z.object({
    cols: z.number(),
    rowHeight: z.number(),
    margin: z.tuple([z.number(), z.number()]),
  }),
  settings: z.object({
    theme: z.enum(['light', 'dark', 'system']),
    defaultProvider: z.enum(['alphaVantage', 'finnhub', 'indianApi']),
    defaultRefreshMs: z.number(),
  }),
})

export type WidgetConfigInput = z.infer<typeof widgetConfigSchema>
export type WidgetInput = z.infer<typeof widgetSchema>
export type DashboardStateInput = z.infer<typeof dashboardStateSchema>
