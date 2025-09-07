'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { BarChart3, Plus, Download, Upload, Sun, Moon, Monitor } from 'lucide-react'
import { useDashboardStore } from '@/state/dashboard.store'
import { downloadJSON, uploadJSON } from '@/lib/storage'

export function Navbar() {
  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const { 
    widgets, 
    settings, 
    setTheme, 
    exportToJSON, 
    importFromJSON,
    addWidget 
  } = useDashboardStore()

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const json = exportToJSON()
      downloadJSON(json, `finboard-export-${new Date().toISOString().split('T')[0]}.json`)
    } catch (error) {
      console.error('Export failed:', error)
    } finally {
      setIsExporting(false)
    }
  }

  const handleImport = async () => {
    setIsImporting(true)
    try {
      const json = await uploadJSON()
      const success = importFromJSON(json)
      if (!success) {
        alert('Failed to import configuration. Please check the file format.')
      }
    } catch (error) {
      console.error('Import failed:', error)
      alert('Failed to import configuration. Please try again.')
    } finally {
      setIsImporting(false)
    }
  }

  const handleAddWidget = () => {
    // For now, add a simple demo widget
    addWidget({
      type: 'cards',
      title: 'Demo Widget',
      provider: 'alphaVantage',
      endpoint: 'topGainers',
      refreshMs: 30000,
    })
  }

  const getThemeIcon = () => {
    switch (settings.theme) {
      case 'light':
        return <Sun className="h-4 w-4" />
      case 'dark':
        return <Moon className="h-4 w-4" />
      default:
        return <Monitor className="h-4 w-4" />
    }
  }

  const cycleTheme = () => {
    const themes = ['system', 'light', 'dark'] as const
    const currentIndex = themes.indexOf(settings.theme)
    const nextIndex = (currentIndex + 1) % themes.length
    setTheme(themes[nextIndex])
  }

  return (
    <header className="border-b bg-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-primary">
                <BarChart3 className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Finance Dashboard</h1>
                <p className="text-sm text-muted-foreground">
                  {widgets.length} active widget{widgets.length !== 1 ? 's' : ''} • Real-time data
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={cycleTheme}
              title={`Current theme: ${settings.theme}`}
            >
              {getThemeIcon()}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleImport}
              disabled={isImporting}
            >
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={isExporting}
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>

            <Button onClick={handleAddWidget}>
              <Plus className="h-4 w-4 mr-2" />
              Add Widget
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
