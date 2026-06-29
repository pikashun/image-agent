import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useLogStore } from '@/stores/log-store'
import { formatTime } from '@/utils/cn'
import { cn } from '@/utils/cn'

export function LogPanel() {
  const entries = useLogStore((s) => s.entries)
  const clear = useLogStore((s) => s.clear)

  const handleClear = (): void => {
    void window.api.logs.clear()
    clear()
  }

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle>日志</CardTitle>
        <Button variant="ghost" size="sm" onClick={handleClear}>
          清空
        </Button>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          {entries.length === 0 ? (
            <div className="text-sm text-muted-foreground">暂无日志</div>
          ) : (
            <div className="space-y-0.5 font-mono text-xs">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className={cn(
                    'flex gap-2',
                    entry.level === 'error' && 'text-destructive',
                    entry.level === 'warn' && 'text-yellow-600'
                  )}
                >
                  <span className="shrink-0 text-muted-foreground">
                    [{formatTime(entry.timestamp)}]
                  </span>
                  <span>{entry.message}</span>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
