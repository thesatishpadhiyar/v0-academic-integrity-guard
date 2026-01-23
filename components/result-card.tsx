"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ConfidenceGauge } from "@/components/confidence-gauge"
import { Badge } from "@/components/ui/badge"
import { FileText, Calendar, Clock } from "lucide-react"

interface ResultCardProps {
  fileName: string
  score: number
  analyzedAt: Date
  totalSentences: number
  flaggedSentences: number
}

export function ResultCard({ 
  fileName, 
  score, 
  analyzedAt, 
  totalSentences, 
  flaggedSentences 
}: ResultCardProps) {
  const getScoreBadge = (value: number) => {
    if (value < 30) return { variant: "default" as const, label: "Low Risk", className: "bg-success text-success-foreground" }
    if (value < 60) return { variant: "default" as const, label: "Medium Risk", className: "bg-warning text-warning-foreground" }
    return { variant: "default" as const, label: "High Risk", className: "bg-destructive text-destructive-foreground" }
  }

  const badge = getScoreBadge(score)

  return (
    <Card className="w-full border-border bg-card shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="font-serif text-xl text-card-foreground">Analysis Results</CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FileText className="h-4 w-4" />
              <span className="truncate max-w-[200px]">{fileName}</span>
            </div>
          </div>
          <Badge className={badge.className}>
            {badge.label}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <div className="flex justify-center py-4">
          <ConfidenceGauge score={score} size="lg" />
        </div>
        
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-lg bg-muted/50 p-3 text-center">
            <p className="text-2xl font-bold font-serif text-foreground">{totalSentences}</p>
            <p className="text-xs text-muted-foreground">Total Sentences</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-3 text-center">
            <p className="text-2xl font-bold font-serif text-destructive">{flaggedSentences}</p>
            <p className="text-xs text-muted-foreground">Flagged</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-3 text-center">
            <div className="flex items-center justify-center gap-1">
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">
              {analyzedAt.toLocaleDateString()}
            </p>
            <p className="text-xs text-muted-foreground">Date</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-3 text-center">
            <div className="flex items-center justify-center gap-1">
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">
              {analyzedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-xs text-muted-foreground">Time</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
