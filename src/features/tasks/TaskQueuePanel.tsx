import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useTaskStore } from '@/stores/task-store'
import { getStatusColor, getStatusLabel } from '@/utils/cn'
import { cn } from '@/utils/cn'

export function TaskQueuePanel() {
  const tasks = useTaskStore((s) => s.tasks)

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="pb-2">
        <CardTitle>任务队列 ({tasks.length})</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          {tasks.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
              暂无任务
            </div>
          ) : (
            <div className="space-y-2">
              {tasks.map((task) => (
                <div key={task.id} className="rounded-md border p-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="truncate font-medium">{task.sourceImage.name}</span>
                    <span className={cn('ml-2 shrink-0', getStatusColor(task.status))}>
                      {getStatusLabel(task.status)}
                    </span>
                  </div>
                  {task.status === 'running' && (
                    <div className="mt-1.5">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                      <span className="mt-0.5 text-muted-foreground">{task.progress}%</span>
                    </div>
                  )}
                  {task.error && (
                    <p className="mt-1 text-destructive">{task.error}</p>
                  )}
                  {task.outputPath && task.status === 'completed' && (
                    <p className="mt-1 truncate text-muted-foreground">{task.outputPath}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
