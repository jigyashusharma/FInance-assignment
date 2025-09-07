'use client'

import { useState } from 'react'
import { Widget } from '@/types/widget'
import { useWidgetData } from '@/hooks/useWidgetData'
import { Skeleton } from '@/components/ui/Skeleton'
import { Input } from '@/components/ui/Input'
import { formatCurrency, formatPercent } from '@/lib/format'
import { Search, ChevronUp, ChevronDown } from 'lucide-react'

interface TableWidgetProps {
  widget: Widget
}

export function TableWidget({ widget }: TableWidgetProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [sortField, setSortField] = useState<keyof any>('symbol')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  
  const { data, isLoading, error } = useWidgetData(widget)

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex space-x-4">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-12" />
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-destructive text-sm">
          Error loading data: {error.message}
        </p>
      </div>
    )
  }

  if (!data || !Array.isArray(data)) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground text-sm">No data available</p>
      </div>
    )
  }

  const filteredData = data.filter(stock =>
    stock.symbol.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const sortedData = [...filteredData].sort((a, b) => {
    const aValue = a[sortField]
    const bValue = b[sortField]
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue)
    }
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue
    }
    
    return 0
  })

  const handleSort = (field: keyof any) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const getSortIcon = (field: keyof any) => {
    if (sortField !== field) return null
    return sortDirection === 'asc' ? 
      <ChevronUp className="h-4 w-4" /> : 
      <ChevronDown className="h-4 w-4" />
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search stocks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th 
                  className="px-4 py-3 text-left text-sm font-medium cursor-pointer hover:bg-muted/70"
                  onClick={() => handleSort('symbol')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Symbol</span>
                    {getSortIcon('symbol')}
                  </div>
                </th>
                <th 
                  className="px-4 py-3 text-left text-sm font-medium cursor-pointer hover:bg-muted/70"
                  onClick={() => handleSort('price')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Price</span>
                    {getSortIcon('price')}
                  </div>
                </th>
                <th 
                  className="px-4 py-3 text-left text-sm font-medium cursor-pointer hover:bg-muted/70"
                  onClick={() => handleSort('volume')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Volume</span>
                    {getSortIcon('volume')}
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium">
                  Change
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedData.map((stock) => {
                // Handle undefined or missing properties
                const price = stock?.price || 0
                const open = stock?.open || 0
                const volume = stock?.volume || 0
                const symbol = stock?.symbol || 'N/A'
                
                const change = price - open
                const changePercent = open !== 0 ? (change / open) * 100 : 0
                const isPositive = change >= 0

                return (
                  <tr key={symbol} className="border-t hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{symbol}</td>
                    <td className="px-4 py-3">
                      {formatCurrency(price, widget.format?.currency || 'USD')}
                    </td>
                    <td className="px-4 py-3">
                      {volume.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        {isPositive ? '+' : ''}{formatPercent(changePercent)}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-sm text-muted-foreground">
        Showing {sortedData.length} of {data.length} stocks
      </div>
    </div>
  )
}
