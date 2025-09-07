export type StockQuote = {
  symbol: string
  price: number
  open: number
  high: number
  low: number
  volume: number
  ts: number
}

export type CandlePoint = {
  ts: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface FinanceAPI {
  searchSymbols(q: string): Promise<string[]>
  getQuote(symbol: string): Promise<StockQuote>
  getCandles(symbol: string, interval: '1D' | '1W' | '1M'): Promise<CandlePoint[]>
  getTopGainers(): Promise<StockQuote[]>
  getWatchlist(symbols: string[]): Promise<StockQuote[]>
}

export type Provider = 'alphaVantage' | 'finnhub' | 'indianApi'
export type Endpoint = 'quote' | 'candles' | 'topGainers' | 'watchlist'
export type Interval = '1D' | '1W' | '1M'
export type Currency = 'INR' | 'USD'

export interface ApiError {
  message: string
  code?: string
  retryAfter?: number
}
