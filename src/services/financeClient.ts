import { FinanceAPI, Provider } from '@/types/finance'
import { AlphaVantageAdapter } from './adapters/alphaVantage'
import { FinnhubAdapter } from './adapters/finnhub'
import { IndianApiAdapter } from './adapters/indianApi'
import { MockAdapter } from './adapters/mockAdapter'

class FinanceClient {
  private adapters = new Map<Provider, FinanceAPI>()
  private isDemoMode: boolean

  constructor() {
    this.isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true'
    this.initializeAdapters()
  }

  private initializeAdapters(): void {
    if (this.isDemoMode) {
      // Use mock adapter for demo mode
      const mockAdapter = new MockAdapter()
      this.adapters.set('alphaVantage', mockAdapter)
      this.adapters.set('finnhub', mockAdapter)
      this.adapters.set('indianApi', mockAdapter)
      return
    }

    // Initialize real adapters with API keys
    const alphaVantageKey = process.env.NEXT_PUBLIC_ALPHA_VANTAGE_KEY
    const finnhubKey = process.env.NEXT_PUBLIC_FINNHUB_KEY
    const indianApiKey = process.env.NEXT_PUBLIC_INDIANAPI_KEY

    if (alphaVantageKey) {
      this.adapters.set('alphaVantage', new AlphaVantageAdapter(alphaVantageKey))
    }

    if (finnhubKey) {
      this.adapters.set('finnhub', new FinnhubAdapter(finnhubKey))
    }

    if (indianApiKey) {
      this.adapters.set('indianApi', new IndianApiAdapter(indianApiKey))
    }

    // Fallback to mock adapter if no real adapters are available
    if (this.adapters.size === 0) {
      console.warn('No API keys found, falling back to mock data')
      const mockAdapter = new MockAdapter()
      this.adapters.set('alphaVantage', mockAdapter)
      this.adapters.set('finnhub', mockAdapter)
      this.adapters.set('indianApi', mockAdapter)
    }
  }

  getAdapter(provider: Provider): FinanceAPI {
    const adapter = this.adapters.get(provider)
    if (!adapter) {
      throw new Error(`No adapter found for provider: ${provider}`)
    }
    return adapter
  }

  getAvailableProviders(): Provider[] {
    return Array.from(this.adapters.keys())
  }

  isProviderAvailable(provider: Provider): boolean {
    return this.adapters.has(provider)
  }

  getDemoModeStatus(): boolean {
    return this.isDemoMode
  }
}

// Export singleton instance
export const financeClient = new FinanceClient()
