import { create } from 'zustand'
import type { TaskItem } from '@/types'

interface TaskStore {
  tasks: TaskItem[]
  isRunning: boolean
  setTasks: (tasks: TaskItem[]) => void
  upsertTask: (task: TaskItem) => void
  setIsRunning: (running: boolean) => void
}

export const useTaskStore = create<TaskStore>((set) => ({
  tasks: [],
  isRunning: false,
  setTasks: (tasks) => set({ tasks }),
  upsertTask: (task) =>
    set((state) => {
      const index = state.tasks.findIndex((t) => t.id === task.id)
      if (index === -1) {
        return { tasks: [...state.tasks, task] }
      }
      const tasks = [...state.tasks]
      tasks[index] = task
      return { tasks }
    }),
  setIsRunning: (isRunning) => set({ isRunning })
}))
