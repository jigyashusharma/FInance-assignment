import { FinanceAPI, StockQuote, CandlePoint, ApiError } from '@/types/finance'

export class AlphaVantageAdapter implements FinanceAPI {
  private apiKey: string
  private baseUrl = 'https://www.alphavantage.co/query'

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async searchSymbols(query: string): Promise<string[]> {
    try {
      const response = await this.makeRequest({
        function: 'SYMBOL_SEARCH',
        keywords: query,
      })

      if (response['Error Message']) {
        throw new Error(response['Error Message'])
      }

      const matches = response.bestMatches || []
      return matches.map((match: any) => match['1. symbol'])
    } catch (error) {
      throw this.normalizeError(error)
    }
  }

  async getQuote(symbol: string): Promise<StockQuote> {
    try {
      const response = await this.makeRequest({
        function: 'GLOBAL_QUOTE',
        symbol: symbol,
      })

      if (response['Error Message']) {
        throw new Error(response['Error Message'])
      }

      const quote = response['Global Quote']
      if (!quote) {
        throw new Error('No quote data found')
      }

      return {
        symbol: quote['01. symbol'],
        price: parseFloat(quote['05. price']),
        open: parseFloat(quote['02. open']),
        high: parseFloat(quote['03. high']),
        low: parseFloat(quote['04. low']),
        volume: parseInt(quote['06. volume']),
        ts: Date.now(),
      }
    } catch (error) {
      throw this.normalizeError(error)
    }
  }

  async getCandles(symbol: string, interval: '1D' | '1W' | '1M'): Promise<CandlePoint[]> {
    try {
      const functionMap = {
        '1D': 'TIME_SERIES_DAILY',
        '1W': 'TIME_SERIES_WEEKLY',
        '1M': 'TIME_SERIES_MONTHLY',
      }

      const response = await this.makeRequest({
        function: functionMap[interval],
        symbol: symbol,
      })

      if (response['Error Message']) {
        throw new Error(response['Error Message'])
      }

      const timeSeriesKey = Object.keys(response).find(key => 
        key.includes('Time Series')
      )

      if (!timeSeriesKey) {
        throw new Error('No time series data found')
      }

      const timeSeries = response[timeSeriesKey]
      const candles: CandlePoint[] = []

      for (const [date, data] of Object.entries(timeSeries as Record<string, any>)) {
        candles.push({
          ts: new Date(date).getTime(),
          open: parseFloat(data['1. open']),
          high: parseFloat(data['2. high']),
          low: parseFloat(data['3. low']),
          close: parseFloat(data['4. close']),
          volume: parseInt(data['5. volume']),
        })
      }

      return candles.sort((a, b) => a.ts - b.ts)
    } catch (error) {
      throw this.normalizeError(error)
    }
  }

  async getTopGainers(): Promise<StockQuote[]> {
    try {
      const response = await this.makeRequest({
        function: 'TOP_GAINERS_LOSERS',
      })

      if (response['Error Message']) {
        throw new Error(response['Error Message'])
      }

      const topGainers = response.top_gainers || []
      return topGainers.map((stock: any) => ({
        symbol: stock.ticker,
        price: parseFloat(stock.price),
        open: parseFloat(stock.price) - parseFloat(stock.change_amount),
        high: parseFloat(stock.price),
        low: parseFloat(stock.price) - parseFloat(stock.change_amount),
        volume: parseInt(stock.volume),
        ts: Date.now(),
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

  private async makeRequest(params: Record<string, string>): Promise<any> {
    const url = new URL(this.baseUrl)
    url.searchParams.append('apikey', this.apiKey)
    
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value)
    })

    const response = await fetch(url.toString())
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    
    if (data['Note']) {
      throw new Error('API rate limit exceeded')
    }

    return data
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
