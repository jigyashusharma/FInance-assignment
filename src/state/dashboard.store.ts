import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { Widget, DashboardState, Provider } from '@/types/widget'
import { saveToStorage, loadFromStorage } from '@/lib/storage'
import { generateId } from '@/lib/numbers'

interface DashboardStore extends DashboardState {
  // Actions
  addWidget: (config: Omit<Widget, 'id' | 'position'>) => void
  updateWidget: (id: string, updates: Partial<Widget>) => void
  removeWidget: (id: string) => void
  duplicateWidget: (id: string) => void
  reorderWidgets: (fromIndex: number, toIndex: number) => void
  updateWidgetPosition: (id: string, position: Widget['position']) => void
  clearAllWidgets: () => void
  
  // Persistence
  loadFromStorage: () => void
  saveToStorage: () => void
  exportToJSON: () => string
  importFromJSON: (json: string) => boolean
  
  // Settings
  updateSettings: (settings: Partial<DashboardState['settings']>) => void
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  setDefaultProvider: (provider: Provider) => void
  setDefaultRefreshMs: (ms: number) => void
}

const defaultState: DashboardState = {
  widgets: [],
  layout: {
    cols: 12,
    rowHeight: 60,
    margin: [16, 16],
  },
  settings: {
    theme: 'system',
    defaultProvider: 'alphaVantage',
    defaultRefreshMs: 30000, // 30 seconds
  },
}

export const useDashboardStore = create<DashboardStore>()(
  devtools(
    persist(
      immer((set, get) => ({
        ...defaultState,

        addWidget: (config) => {
          set((state) => {
            const newWidget: Widget = {
              ...config,
              id: generateId(),
              position: {
                x: 0,
                y: 0,
                w: config.type === 'chart' ? 6 : config.type === 'table' ? 8 : 4,
                h: config.type === 'chart' ? 4 : 3,
              },
              lastUpdated: undefined,
              isLoading: false,
              error: undefined,
            }
            
            state.widgets.push(newWidget)
          })
        },

        updateWidget: (id, updates) => {
          set((state) => {
            const widgetIndex = state.widgets.findIndex(w => w.id === id)
            if (widgetIndex !== -1) {
              Object.assign(state.widgets[widgetIndex], updates)
            }
          })
        },

        removeWidget: (id) => {
          set((state) => {
            state.widgets = state.widgets.filter(w => w.id !== id)
          })
        },

        duplicateWidget: (id) => {
          set((state) => {
            const widget = state.widgets.find(w => w.id === id)
            if (widget) {
              const duplicatedWidget: Widget = {
                ...widget,
                id: generateId(),
                title: `${widget.title} (Copy)`,
                position: {
                  ...widget.position,
                  x: widget.position.x + 1,
                  y: widget.position.y + 1,
                },
                lastUpdated: undefined,
                isLoading: false,
                error: undefined,
              }
              state.widgets.push(duplicatedWidget)
            }
          })
        },

        reorderWidgets: (fromIndex, toIndex) => {
          set((state) => {
            const widget = state.widgets[fromIndex]
            state.widgets.splice(fromIndex, 1)
            state.widgets.splice(toIndex, 0, widget)
          })
        },

        updateWidgetPosition: (id, position) => {
          set((state) => {
            const widget = state.widgets.find(w => w.id === id)
            if (widget) {
              widget.position = position
            }
          })
        },

        clearAllWidgets: () => {
          set((state) => {
            state.widgets = []
          })
        },

        loadFromStorage: () => {
          const stored = loadFromStorage()
          if (stored) {
            set((state) => {
              Object.assign(state, stored)
            })
          }
        },

        saveToStorage: () => {
          const state = get()
          saveToStorage({
            widgets: state.widgets,
            layout: state.layout,
            settings: state.settings,
          })
        },

        exportToJSON: () => {
          const state = get()
          return JSON.stringify({
            version: '1.0.0',
            data: {
              widgets: state.widgets,
              layout: state.layout,
              settings: state.settings,
            },
            timestamp: Date.now(),
            exportedBy: 'FinBoard',
          }, null, 2)
        },

        importFromJSON: (json) => {
          try {
            const parsed = JSON.parse(json)
            if (parsed.data && parsed.data.widgets) {
              set((state) => {
                state.widgets = parsed.data.widgets
                state.layout = parsed.data.layout || state.layout
                state.settings = parsed.data.settings || state.settings
              })
              return true
            }
            return false
          } catch (error) {
            console.error('Failed to import JSON:', error)
            return false
          }
        },

        updateSettings: (settings) => {
          set((state) => {
            Object.assign(state.settings, settings)
          })
        },

        setTheme: (theme) => {
          set((state) => {
            state.settings.theme = theme
          })
        },

        setDefaultProvider: (provider) => {
          set((state) => {
            state.settings.defaultProvider = provider
          })
        },

        setDefaultRefreshMs: (ms) => {
          set((state) => {
            state.settings.defaultRefreshMs = ms
          })
        },
      })),
      {
        name: 'finboard-dashboard',
        partialize: (state) => ({
          widgets: state.widgets,
          layout: state.layout,
          settings: state.settings,
        }),
      }
    ),
    {
      name: 'dashboard-store',
    }
  )
)
