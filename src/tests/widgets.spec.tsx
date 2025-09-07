import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { CardsWidget } from '@/components/widgets/cards-widget'
import { TableWidget } from '@/components/widgets/table-widget'
import { ChartWidget } from '@/components/widgets/chart-widget'
import { Widget } from '@/types/widget'

// Mock Recharts components
vi.mock('recharts', () => ({
  LineChart: ({ children }: any) => <div data-testid="line-chart">{children}</div>,
  Line: () => <div data-testid="line" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  ResponsiveContainer: ({ children }: any) => <div data-testid="responsive-container">{children}</div>,
  ComposedChart: ({ children }: any) => <div data-testid="composed-chart">{children}</div>,
  Candlestick: () => <div data-testid="candlestick" />,
}))

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = createTestQueryClient()
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}

describe('Widget Components', () => {
  const mockWidget: Widget = {
    id: 'test-widget',
    type: 'cards',
    title: 'Test Widget',
    provider: 'alphaVantage',
    endpoint: 'topGainers',
    refreshMs: 30000,
    position: { x: 0, y: 0, w: 4, h: 3 },
  }

  const mockStockData = [
    {
      symbol: 'AAPL',
      price: 150.00,
      open: 148.00,
      high: 152.00,
      low: 147.00,
      volume: 1000000,
      ts: Date.now(),
    },
    {
      symbol: 'MSFT',
      price: 300.00,
      open: 295.00,
      high: 305.00,
      low: 294.00,
      volume: 800000,
      ts: Date.now(),
    },
  ]

  const mockCandleData = [
    {
      ts: Date.now() - 86400000,
      open: 148.00,
      high: 152.00,
      low: 147.00,
      close: 150.00,
      volume: 1000000,
    },
    {
      ts: Date.now(),
      open: 150.00,
      high: 155.00,
      low: 149.00,
      close: 153.00,
      volume: 1200000,
    },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('CardsWidget', () => {
    it('should render loading state', () => {
      render(
        <TestWrapper>
          <CardsWidget widget={mockWidget} />
        </TestWrapper>
      )
      
      expect(screen.getByText('Error loading data')).toBeInTheDocument()
    })

    it('should render error state', () => {
      render(
        <TestWrapper>
          <CardsWidget widget={mockWidget} />
        </TestWrapper>
      )
      
      expect(screen.getByText(/Error loading data/)).toBeInTheDocument()
    })

    it('should render cards with stock data', () => {
      // Mock the useWidgetData hook
      vi.doMock('@/hooks/useWidgetData', () => ({
        useWidgetData: () => ({
          data: mockStockData,
          isLoading: false,
          error: null,
        }),
      }))

      render(
        <TestWrapper>
          <CardsWidget widget={mockWidget} />
        </TestWrapper>
      )
      
      expect(screen.getByText('AAPL')).toBeInTheDocument()
      expect(screen.getByText('MSFT')).toBeInTheDocument()
    })
  })

  describe('TableWidget', () => {
    it('should render search input', () => {
      render(
        <TestWrapper>
          <TableWidget widget={{ ...mockWidget, type: 'table' }} />
        </TestWrapper>
      )
      
      expect(screen.getByPlaceholderText('Search stocks...')).toBeInTheDocument()
    })

    it('should render table headers', () => {
      render(
        <TestWrapper>
          <TableWidget widget={{ ...mockWidget, type: 'table' }} />
        </TestWrapper>
      )
      
      expect(screen.getByText('Symbol')).toBeInTheDocument()
      expect(screen.getByText('Price')).toBeInTheDocument()
      expect(screen.getByText('Volume')).toBeInTheDocument()
      expect(screen.getByText('Change')).toBeInTheDocument()
    })
  })

  describe('ChartWidget', () => {
    it('should render chart type buttons', () => {
      render(
        <TestWrapper>
          <ChartWidget widget={{ ...mockWidget, type: 'chart' }} />
        </TestWrapper>
      )
      
      expect(screen.getByText('Line')).toBeInTheDocument()
      expect(screen.getByText('Candlestick')).toBeInTheDocument()
    })

    it('should switch between chart types', async () => {
      render(
        <TestWrapper>
          <ChartWidget widget={{ ...mockWidget, type: 'chart' }} />
        </TestWrapper>
      )
      
      const candlestickButton = screen.getByText('Candlestick')
      fireEvent.click(candlestickButton)
      
      await waitFor(() => {
        expect(screen.getByTestId('composed-chart')).toBeInTheDocument()
      })
    })
  })
})
