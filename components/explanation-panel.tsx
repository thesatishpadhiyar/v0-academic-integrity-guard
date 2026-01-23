"use client"

import React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, CheckCircle, Info } from "lucide-react"
import { cn } from "@/lib/utils"

export interface FlaggedSentence {
  id: string
  text: string
  confidence: number
  reason: string
  startIndex: number
  endIndex: number
}

interface ExplanationPanelProps {
  originalText: string
  flaggedSentences: FlaggedSentence[]
  overallExplanation: string
}

export function ExplanationPanel({ 
  originalText, 
  flaggedSentences, 
  overallExplanation 
}: ExplanationPanelProps) {
  const [selectedSentence, setSelectedSentence] = useState<string | null>(null)

  const getConfidenceLevel = (confidence: number) => {
    if (confidence < 50) return { label: "Low", className: "bg-warning/20 text-warning border-warning/30" }
    if (confidence < 75) return { label: "Medium", className: "bg-warning/20 text-warning border-warning/30" }
    return { label: "High", className: "bg-destructive/20 text-destructive border-destructive/30" }
  }

  const renderHighlightedText = () => {
    if (flaggedSentences.length === 0) {
      return <p className="text-foreground leading-relaxed">{originalText}</p>
    }

    const sortedSentences = [...flaggedSentences].sort((a, b) => a.startIndex - b.startIndex)
    const elements: React.ReactNode[] = []
    let lastIndex = 0

    sortedSentences.forEach((sentence, index) => {
      // Add text before this sentence
      if (sentence.startIndex > lastIndex) {
        elements.push(
          <span key={`text-${index}`} className="text-foreground">
            {originalText.slice(lastIndex, sentence.startIndex)}
          </span>
        )
      }

      // Add highlighted sentence
      const isSelected = selectedSentence === sentence.id
      elements.push(
        <span
          key={sentence.id}
          className={cn(
            "cursor-pointer rounded px-1 transition-all duration-200",
            sentence.confidence >= 75 
              ? "bg-destructive/30 hover:bg-destructive/40" 
              : "bg-warning/30 hover:bg-warning/40",
            isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background"
          )}
          onClick={() => setSelectedSentence(isSelected ? null : sentence.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setSelectedSentence(isSelected ? null : sentence.id)
            }
          }}
          aria-label={`Flagged sentence with ${sentence.confidence}% AI confidence`}
        >
          {originalText.slice(sentence.startIndex, sentence.endIndex)}
        </span>
      )

      lastIndex = sentence.endIndex
    })

    // Add remaining text
    if (lastIndex < originalText.length) {
      elements.push(
        <span key="text-end" className="text-foreground">
          {originalText.slice(lastIndex)}
        </span>
      )
    }

    return <p className="leading-relaxed">{elements}</p>
  }

  return (
    <Card className="w-full border-border bg-card shadow-lg">
      <CardHeader>
        <CardTitle className="font-serif text-xl text-card-foreground">Detailed Analysis</CardTitle>
      </CardHeader>
      
      <CardContent>
        <Tabs defaultValue="highlighted" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="highlighted" className="text-sm">
              Highlighted Text
            </TabsTrigger>
            <TabsTrigger value="flagged" className="text-sm">
              Flagged Sentences
            </TabsTrigger>
            <TabsTrigger value="explanation" className="text-sm">
              Explanation
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="highlighted" className="mt-0">
            <ScrollArea className="h-[300px] rounded-lg border border-border bg-muted/30 p-4">
              {renderHighlightedText()}
            </ScrollArea>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded bg-destructive/30" />
                <span className="text-muted-foreground">High AI likelihood</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded bg-warning/30" />
                <span className="text-muted-foreground">Medium AI likelihood</span>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="flagged" className="mt-0">
            <ScrollArea className="h-[300px]">
              {flaggedSentences.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-8 text-center">
                  <CheckCircle className="h-12 w-12 text-success mb-4" />
                  <p className="text-lg font-medium text-foreground">No AI-generated content detected</p>
                  <p className="text-sm text-muted-foreground">The text appears to be human-written</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {flaggedSentences.map((sentence, index) => {
                    const level = getConfidenceLevel(sentence.confidence)
                    return (
                      <div
                        key={sentence.id}
                        className={cn(
                          "rounded-lg border p-4 transition-all",
                          selectedSentence === sentence.id 
                            ? "border-primary bg-primary/5" 
                            : "border-border bg-muted/30 hover:bg-muted/50"
                        )}
                        onClick={() => setSelectedSentence(
                          selectedSentence === sentence.id ? null : sentence.id
                        )}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            setSelectedSentence(
                              selectedSentence === sentence.id ? null : sentence.id
                            )
                          }
                        }}
                      >
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
                            <span className="text-sm font-medium text-foreground">
                              Sentence {index + 1}
                            </span>
                          </div>
                          <Badge variant="outline" className={level.className}>
                            {sentence.confidence}% AI
                          </Badge>
                        </div>
                        <p className="text-sm text-foreground mb-2 font-mono bg-muted/50 p-2 rounded">
                          {`"${sentence.text}"`}
                        </p>
                        <div className="flex items-start gap-2 text-sm text-muted-foreground">
                          <Info className="h-4 w-4 shrink-0 mt-0.5" />
                          <span>{sentence.reason}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
          
          <TabsContent value="explanation" className="mt-0">
            <ScrollArea className="h-[300px] rounded-lg border border-border bg-muted/30 p-4">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <p className="text-foreground leading-relaxed whitespace-pre-line">
                  {overallExplanation}
                </p>
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
