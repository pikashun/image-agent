import { v4 as uuidv4 } from 'uuid'
import type { LogEntry } from '../../../src/types'

export class LogService {
  private entries: LogEntry[] = []
  private listeners: Array<(entry: LogEntry) => void> = []

  log(message: string, level: LogEntry['level'] = 'info'): LogEntry {
    const entry: LogEntry = {
      id: uuidv4(),
      timestamp: Date.now(),
      message,
      level
    }
    this.entries.push(entry)
    if (this.entries.length > 500) {
      this.entries = this.entries.slice(-500)
    }
    this.listeners.forEach((listener) => listener(entry))
    return entry
  }

  getAll(): LogEntry[] {
    return [...this.entries]
  }

  clear(): void {
    this.entries = []
  }

  subscribe(listener: (entry: LogEntry) => void): () => void {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }
}
