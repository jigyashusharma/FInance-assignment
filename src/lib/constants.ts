export const PROVIDERS = {
  alphaVantage: {
    name: 'Alpha Vantage',
    baseUrl: 'https://www.alphavantage.co/query',
    rateLimit: 5, // requests per minute
  },
  finnhub: {
    name: 'Finnhub',
    baseUrl: 'https://finnhub.io/api/v1',
    rateLimit: 60, // requests per minute
  },
  indianApi: {
    name: 'Indian API',
    baseUrl: 'https://api.indianapi.com/v1',
    rateLimit: 100, // requests per minute
  },
} as const

export const WIDGET_TYPES = {
  table: { name: 'Table', icon: '📊' },
  cards: { name: 'Cards', icon: '🃏' },
  chart: { name: 'Chart', icon: '📈' },
} as const

export const ENDPOINTS = {
  quote: { name: 'Quote', description: 'Get current stock price' },
  candles: { name: 'Candles', description: 'Get historical price data' },
  topGainers: { name: 'Top Gainers', description: 'Get top performing stocks' },
  watchlist: { name: 'Watchlist', description: 'Get multiple stock quotes' },
} as const

export const INTERVALS = {
  '1D': { name: 'Daily', description: 'Daily candles' },
  '1W': { name: 'Weekly', description: 'Weekly candles' },
  '1M': { name: 'Monthly', description: 'Monthly candles' },
} as const

export const CURRENCIES = {
  INR: { symbol: '₹', name: 'Indian Rupee' },
  USD: { symbol: '$', name: 'US Dollar' },
} as const

export const DEFAULT_REFRESH_INTERVALS = [5, 10, 30, 60, 300, 600] // seconds

export const GRID_CONFIG = {
  cols: 12,
  rowHeight: 60,
  margin: [16, 16] as [number, number],
  breakpoints: {
    lg: 1200,
    md: 996,
    sm: 768,
    xs: 480,
  },
} as const
