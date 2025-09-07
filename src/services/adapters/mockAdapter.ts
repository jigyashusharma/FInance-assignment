import { FinanceAPI, StockQuote, CandlePoint } from '@/types/finance'

export class MockAdapter implements FinanceAPI {
  private mockData = {
    symbols: ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX', 'BTC', 'ETH'],
    quotes: new Map<string, StockQuote>(),
    candles: new Map<string, CandlePoint[]>(),
  }

  constructor() {
    this.initializeMockData()
  }

  async searchSymbols(query: string): Promise<string[]> {
    await this.delay(100)
    return this.mockData.symbols.filter(symbol => 
      symbol.toLowerCase().includes(query.toLowerCase())
    )
  }

  async getQuote(symbol: string): Promise<StockQuote> {
    await this.delay(200)
    
    if (this.mockData.quotes.has(symbol)) {
      const quote = this.mockData.quotes.get(symbol)!
      return { ...quote, ts: Date.now() }
    }

    // Generate random quote if not found
    const basePrice = Math.random() * 1000 + 50
    const change = (Math.random() - 0.5) * 20
    const quote: StockQuote = {
      symbol,
      price: basePrice,
      open: basePrice - change,
      high: basePrice + Math.random() * 10,
      low: basePrice - Math.random() * 10,
      volume: Math.floor(Math.random() * 1000000),
      ts: Date.now(),
    }

    this.mockData.quotes.set(symbol, quote)
    return quote
  }

  async getCandles(symbol: string, interval: '1D' | '1W' | '1M'): Promise<CandlePoint[]> {
    await this.delay(300)
    
    const key = `${symbol}-${interval}`
    if (this.mockData.candles.has(key)) {
      return this.mockData.candles.get(key)!
    }

    const candles = this.generateMockCandles(interval)
    this.mockData.candles.set(key, candles)
    return candles
  }

  async getTopGainers(): Promise<StockQuote[]> {
    await this.delay(250)
    
    const gainers = await Promise.all(
      ['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'NVDA'].map(symbol => this.getQuote(symbol))
    )
    
    return gainers.sort((a, b) => {
      const aChange = ((a.price - a.open) / a.open) * 100
      const bChange = ((b.price - b.open) / b.open) * 100
      return bChange - aChange
    })
  }

  async getWatchlist(symbols: string[]): Promise<StockQuote[]> {
    await this.delay(150)
    return Promise.all(symbols.map(symbol => this.getQuote(symbol)))
  }

  private initializeMockData(): void {
    // Initialize with some realistic data
    const symbols = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA']
    symbols.forEach(symbol => {
      const basePrice = Math.random() * 1000 + 50
      this.mockData.quotes.set(symbol, {
        symbol,
        price: basePrice,
        open: basePrice - (Math.random() - 0.5) * 10,
        high: basePrice + Math.random() * 5,
        low: basePrice - Math.random() * 5,
        volume: Math.floor(Math.random() * 1000000),
        ts: Date.now(),
      })
    })
  }

  private generateMockCandles(interval: '1D' | '1W' | '1M'): CandlePoint[] {
    const days = interval === '1D' ? 30 : interval === '1W' ? 52 : 12
    const candles: CandlePoint[] = []
    
    let basePrice = 100 + Math.random() * 200
    const now = Date.now()
    
    for (let i = days; i >= 0; i--) {
      const ts = now - (i * (interval === '1D' ? 24 : interval === '1W' ? 7 * 24 : 30 * 24) * 60 * 60 * 1000)
      const volatility = 0.02
      const change = (Math.random() - 0.5) * volatility * basePrice
      
      const open = basePrice
      const close = basePrice + change
      const high = Math.max(open, close) + Math.random() * volatility * basePrice
      const low = Math.min(open, close) - Math.random() * volatility * basePrice
      
      candles.push({
        ts,
        open,
        high,
        low,
        close,
        volume: Math.floor(Math.random() * 1000000),
      })
      
      basePrice = close
    }
    
    return candles
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}
