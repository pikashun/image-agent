import { create } from 'zustand'
import type { LogEntry } from '@/types'

interface LogStore {
  entries: LogEntry[]
  setEntries: (entries: LogEntry[]) => void
  addEntry: (entry: LogEntry) => void
  clear: () => void
}

export const useLogStore = create<LogStore>((set) => ({
  entries: [],
  setEntries: (entries) => set({ entries }),
  addEntry: (entry) =>
    set((state) => ({
      entries: [...state.entries, entry].slice(-500)
    })),
  clear: () => set({ entries: [] })
}))
