"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { FileText, Trash2, Eye, History } from "lucide-react"
import { cn } from "@/lib/utils"

export interface HistoryItem {
  id: string
  fileName: string
  score: number
  analyzedAt: Date
  totalSentences: number
  flaggedSentences: number
}

interface HistoryTableProps {
  items: HistoryItem[]
  onView: (id: string) => void
  onDelete: (id: string) => void
  onClear: () => void
}

export function HistoryTable({ items, onView, onDelete, onClear }: HistoryTableProps) {
  const getScoreBadge = (value: number) => {
    if (value < 30) return { label: `${value}%`, className: "bg-success/20 text-success border-success/30" }
    if (value < 60) return { label: `${value}%`, className: "bg-warning/20 text-warning border-warning/30" }
    return { label: `${value}%`, className: "bg-destructive/20 text-destructive border-destructive/30" }
  }

  if (items.length === 0) {
    return (
      <Card className="w-full border-border bg-card shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-xl text-card-foreground">
            <History className="h-5 w-5" />
            Analysis History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-muted p-4 mb-4">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-lg font-medium text-foreground">No analyses yet</p>
            <p className="text-sm text-muted-foreground">
              Upload an essay to get started
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full border-border bg-card shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 font-serif text-xl text-card-foreground">
          <History className="h-5 w-5" />
          Analysis History
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="text-muted-foreground hover:text-destructive"
        >
          Clear All
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[400px]">
          {/* Desktop Table */}
          <div className="hidden md:block">
            <table className="w-full">
              <thead className="bg-muted/50 sticky top-0">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">File Name</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Date</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-muted-foreground">AI Risk Score</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-muted-foreground">Flagged Sentences</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => {
                  const badge = getScoreBadge(item.score)
                  return (
                    <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span className="text-sm text-foreground truncate max-w-[200px]">
                            {item.fileName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {item.analyzedAt.toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge variant="outline" className={badge.className}>
                          {badge.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-foreground">
                        {item.flaggedSentences}/{item.totalSentences}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onView(item.id)}
                            aria-label="View analysis"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onDelete(item.id)}
                            className="text-muted-foreground hover:text-destructive"
                            aria-label="Delete analysis"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-border">
            {items.map((item) => {
              const badge = getScoreBadge(item.score)
              return (
                <div key={item.id} className="p-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="text-sm font-medium text-foreground truncate">
                        {item.fileName}
                      </span>
                    </div>
                    <Badge variant="outline" className={cn(badge.className, "shrink-0")}>
                      {badge.label}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-4 text-muted-foreground">
                      <span>{item.analyzedAt.toLocaleDateString()}</span>
                      <span>{item.flaggedSentences} flagged</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onView(item.id)}
                        aria-label="View analysis"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(item.id)}
                        className="text-muted-foreground hover:text-destructive"
                        aria-label="Delete analysis"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
