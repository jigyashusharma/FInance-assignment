import { FinanceAPI, StockQuote, CandlePoint, ApiError } from '@/types/finance'

export class IndianApiAdapter implements FinanceAPI {
  private apiKey: string
  private baseUrl = 'https://api.indianapi.com/v1'

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async searchSymbols(query: string): Promise<string[]> {
    try {
      const response = await this.makeRequest('/search', { q: query })
      
      if (!response.data) {
        return []
      }

      return response.data.map((item: any) => item.symbol)
    } catch (error) {
      throw this.normalizeError(error)
    }
  }

  async getQuote(symbol: string): Promise<StockQuote> {
    try {
      const response = await this.makeRequest('/quote', { symbol })
      
      if (!response.data) {
        throw new Error('No quote data found')
      }

      const data = response.data
      return {
        symbol: data.symbol,
        price: parseFloat(data.price),
        open: parseFloat(data.open),
        high: parseFloat(data.high),
        low: parseFloat(data.low),
        volume: parseInt(data.volume) || 0,
        ts: new Date(data.timestamp).getTime(),
      }
    } catch (error) {
      throw this.normalizeError(error)
    }
  }

  async getCandles(symbol: string, interval: '1D' | '1W' | '1M'): Promise<CandlePoint[]> {
    try {
      const intervalMap = {
        '1D': 'daily',
        '1W': 'weekly',
        '1M': 'monthly',
      }

      const response = await this.makeRequest('/candles', {
        symbol,
        interval: intervalMap[interval],
      })

      if (!response.data) {
        throw new Error('No candle data found')
      }

      return response.data.map((candle: any) => ({
        ts: new Date(candle.timestamp).getTime(),
        open: parseFloat(candle.open),
        high: parseFloat(candle.high),
        low: parseFloat(candle.low),
        close: parseFloat(candle.close),
        volume: parseInt(candle.volume) || 0,
      })).sort((a, b) => a.ts - b.ts)
    } catch (error) {
      throw this.normalizeError(error)
    }
  }

  async getTopGainers(): Promise<StockQuote[]> {
    try {
      const response = await this.makeRequest('/top-gainers')
      
      if (!response.data) {
        return []
      }

      return response.data.map((stock: any) => ({
        symbol: stock.symbol,
        price: parseFloat(stock.price),
        open: parseFloat(stock.open),
        high: parseFloat(stock.high),
        low: parseFloat(stock.low),
        volume: parseInt(stock.volume) || 0,
        ts: new Date(stock.timestamp).getTime(),
      }))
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
    url.searchParams.append('api_key', this.apiKey)
    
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
