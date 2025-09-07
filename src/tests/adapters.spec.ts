import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AlphaVantageAdapter } from '@/services/adapters/alphaVantage'
import { FinnhubAdapter } from '@/services/adapters/finnhub'
import { IndianApiAdapter } from '@/services/adapters/indianApi'
import { MockAdapter } from '@/services/adapters/mockAdapter'

// Mock fetch
global.fetch = vi.fn()

describe('Finance API Adapters', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('AlphaVantageAdapter', () => {
    const adapter = new AlphaVantageAdapter('test-key')

    it('should search symbols', async () => {
      const mockResponse = {
        bestMatches: [
          { '1. symbol': 'AAPL' },
          { '1. symbol': 'MSFT' },
        ],
      }

      ;(fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      })

      const result = await adapter.searchSymbols('AAPL')
      expect(result).toEqual(['AAPL', 'MSFT'])
    })

    it('should get quote', async () => {
      const mockResponse = {
        'Global Quote': {
          '01. symbol': 'AAPL',
          '02. open': '150.00',
          '03. high': '155.00',
          '04. low': '149.00',
          '05. price': '152.50',
          '06. volume': '1000000',
        },
      }

      ;(fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      })

      const result = await adapter.getQuote('AAPL')
      expect(result).toEqual({
        symbol: 'AAPL',
        price: 152.5,
        open: 150,
        high: 155,
        low: 149,
        volume: 1000000,
        ts: expect.any(Number),
      })
    })

    it('should handle rate limit errors', async () => {
      const mockResponse = {
        Note: 'API call frequency is 5 calls per minute',
      }

      ;(fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      })

      await expect(adapter.getQuote('AAPL')).rejects.toThrow('API rate limit exceeded')
    })
  })

  describe('FinnhubAdapter', () => {
    const adapter = new FinnhubAdapter('test-key')

    it('should get quote', async () => {
      const mockResponse = {
        c: 152.5,
        o: 150,
        h: 155,
        l: 149,
        v: 1000000,
        t: 1640995200,
      }

      ;(fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      })

      const result = await adapter.getQuote('AAPL')
      expect(result).toEqual({
        symbol: 'AAPL',
        price: 152.5,
        open: 150,
        high: 155,
        low: 149,
        volume: 1000000,
        ts: 1640995200000,
      })
    })
  })

  describe('IndianApiAdapter', () => {
    const adapter = new IndianApiAdapter('test-key')

    it('should get quote', async () => {
      const mockResponse = {
        data: {
          symbol: 'AAPL',
          price: '152.50',
          open: '150.00',
          high: '155.00',
          low: '149.00',
          volume: '1000000',
          timestamp: '2022-01-01T00:00:00Z',
        },
      }

      ;(fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      })

      const result = await adapter.getQuote('AAPL')
      expect(result).toEqual({
        symbol: 'AAPL',
        price: 152.5,
        open: 150,
        high: 155,
        low: 149,
        volume: 1000000,
        ts: expect.any(Number),
      })
    })
  })

  describe('MockAdapter', () => {
    const adapter = new MockAdapter()

    it('should search symbols', async () => {
      const result = await adapter.searchSymbols('AAPL')
      expect(result).toContain('AAPL')
    })

    it('should get quote', async () => {
      const result = await adapter.getQuote('AAPL')
      expect(result).toMatchObject({
        symbol: 'AAPL',
        price: expect.any(Number),
        open: expect.any(Number),
        high: expect.any(Number),
        low: expect.any(Number),
        volume: expect.any(Number),
        ts: expect.any(Number),
      })
    })

    it('should get top gainers', async () => {
      const result = await adapter.getTopGainers()
      expect(Array.isArray(result)).toBe(true)
      expect(result.length).toBeGreaterThan(0)
    })

    it('should get candles', async () => {
      const result = await adapter.getCandles('AAPL', '1D')
      expect(Array.isArray(result)).toBe(true)
      expect(result.length).toBeGreaterThan(0)
      expect(result[0]).toMatchObject({
        ts: expect.any(Number),
        open: expect.any(Number),
        high: expect.any(Number),
        low: expect.any(Number),
        close: expect.any(Number),
        volume: expect.any(Number),
      })
    })
  })
})
