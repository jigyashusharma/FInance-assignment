import { DashboardState } from '@/types/widget'

const STORAGE_KEY = 'finboard-dashboard'
const STORAGE_VERSION = '1.0.0'

interface StoredData {
  version: string
  data: DashboardState
  timestamp: number
}

export function saveToStorage(state: DashboardState): void {
  try {
    const storedData: StoredData = {
      version: STORAGE_VERSION,
      data: state,
      timestamp: Date.now(),
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storedData))
  } catch (error) {
    console.error('Failed to save to localStorage:', error)
  }
}

export function loadFromStorage(): DashboardState | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return null
    
    const parsed: StoredData = JSON.parse(stored)
    
    // Check version compatibility
    if (parsed.version !== STORAGE_VERSION) {
      console.warn('Storage version mismatch, clearing data')
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    
    return parsed.data
  } catch (error) {
    console.error('Failed to load from localStorage:', error)
    return null
  }
}

export function clearStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error('Failed to clear localStorage:', error)
  }
}

export function exportToJSON(state: DashboardState): string {
  const exportData = {
    version: STORAGE_VERSION,
    data: state,
    timestamp: Date.now(),
    exportedBy: 'FinBoard',
  }
  
  return JSON.stringify(exportData, null, 2)
}

export function importFromJSON(json: string): DashboardState | null {
  try {
    const parsed = JSON.parse(json)
    
    if (!parsed.data || !parsed.version) {
      throw new Error('Invalid export format')
    }
    
    // Validate the imported data structure
    if (!parsed.data.widgets || !Array.isArray(parsed.data.widgets)) {
      throw new Error('Invalid widgets data')
    }
    
    return parsed.data
  } catch (error) {
    console.error('Failed to import JSON:', error)
    return null
  }
}

export function downloadJSON(data: string, filename = 'finboard-export.json'): void {
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function uploadJSON(): Promise<string> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    
    input.onchange = (event) => {
      const file = (event.target as HTMLInputElement).files?.[0]
      if (!file) {
        reject(new Error('No file selected'))
        return
      }
      
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        resolve(content)
      }
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsText(file)
    }
    
    input.click()
  })
}
