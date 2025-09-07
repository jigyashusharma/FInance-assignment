import { FinanceAPI, StockQuote, CandlePoint, ApiError } from '@/types/finance'

export class FinnhubAdapter implements FinanceAPI {
  private apiKey: string
  private baseUrl = 'https://finnhub.io/api/v1'

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async searchSymbols(query: string): Promise<string[]> {
    try {
      const response = await this.makeRequest('/search', { q: query })
      
      if (!response.result) {
        return []
      }

      return response.result.map((item: any) => item.symbol)
    } catch (error) {
      throw this.normalizeError(error)
    }
  }

  async getQuote(symbol: string): Promise<StockQuote> {
    try {
      const response = await this.makeRequest('/quote', { symbol })
      
      if (!response.c) {
        throw new Error('No quote data found')
      }

      return {
        symbol,
        price: response.c,
        open: response.o,
        high: response.h,
        low: response.l,
        volume: response.v || 0,
        ts: response.t * 1000, // Convert to milliseconds
      }
    } catch (error) {
      throw this.normalizeError(error)
    }
  }

  async getCandles(symbol: string, interval: '1D' | '1W' | '1M'): Promise<CandlePoint[]> {
    try {
      const resolutionMap = {
        '1D': 'D',
        '1W': 'W',
        '1M': 'M',
      }

      const to = Math.floor(Date.now() / 1000)
      const from = to - (interval === '1D' ? 365 * 24 * 60 * 60 : 
                        interval === '1W' ? 5 * 365 * 24 * 60 * 60 : 
                        10 * 365 * 24 * 60 * 60)

      const response = await this.makeRequest('/stock/candle', {
        symbol,
        resolution: resolutionMap[interval],
        from: from.toString(),
        to: to.toString(),
      })

      if (response.s !== 'ok') {
        throw new Error('No candle data found')
      }

      const { t, o, h, l, c, v } = response
      const candles: CandlePoint[] = []

      for (let i = 0; i < t.length; i++) {
        candles.push({
          ts: t[i] * 1000, // Convert to milliseconds
          open: o[i],
          high: h[i],
          low: l[i],
          close: c[i],
          volume: v[i] || 0,
        })
      }

      return candles.sort((a, b) => a.ts - b.ts)
    } catch (error) {
      throw this.normalizeError(error)
    }
  }

  async getTopGainers(): Promise<StockQuote[]> {
    try {
      // Finnhub doesn't have a direct top gainers endpoint
      // We'll use a predefined list of popular stocks
      const popularSymbols = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX']
      return this.getWatchlist(popularSymbols)
    } catch (error) {
      throw this.normalizeError(error)
    }
  }

  async getWatchlist(symbols: string[]): Promise<StockQuote[]> {
    const quotes = await Promise.allSettled(
      symbols.map(symbol => this.getQuote(symbol))
    )

    return quotes
      .filter((result): result is PromiseFulfilledResult<StockQuote> => 
        result.status === 'fulfilled'
      )
      .map(result => result.value)
  }

  private async makeRequest(endpoint: string, params: Record<string, string> = {}): Promise<any> {
    const url = new URL(`${this.baseUrl}${endpoint}`)
    url.searchParams.append('token', this.apiKey)
    
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value)
    })

    const response = await fetch(url.toString())
    
    if (!response.ok) {
      if (response.status === 429) {
        throw new Error('API rate limit exceeded')
      }
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    return response.json()
  }

  private normalizeError(error: any): ApiError {
    if (error.message?.includes('rate limit')) {
      return {
        message: 'API rate limit exceeded',
        code: 'RATE_LIMIT',
        retryAfter: 60,
      }
    }

    return {
      message: error.message || 'Unknown error occurred',
      code: error.code,
    }
  }
}
