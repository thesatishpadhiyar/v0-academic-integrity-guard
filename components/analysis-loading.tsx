"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Shield, Sparkles, FileSearch, Brain } from "lucide-react"
import { useEffect, useState } from "react"

const loadingSteps = [
  { icon: FileSearch, text: "Reading document..." },
  { icon: Brain, text: "Analyzing writing patterns..." },
  { icon: Sparkles, text: "Detecting AI signatures..." },
  { icon: Shield, text: "Generating report..." },
]

export function AnalysisLoading() {
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % loadingSteps.length)
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  const CurrentIcon = loadingSteps[currentStep].icon

  return (
    <div className="space-y-6">
      <Card className="border-border bg-card shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-lg" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Animated Loading State */}
          <div className="flex flex-col items-center justify-center py-12">
            <div className="relative">
              <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
              <div className="relative flex items-center justify-center rounded-full bg-primary/10 p-6">
                <CurrentIcon className="h-12 w-12 text-primary animate-pulse" />
              </div>
            </div>
            <p className="mt-6 text-lg font-medium text-foreground animate-pulse">
              {loadingSteps[currentStep].text}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              This may take a few moments
            </p>
            
            {/* Progress dots */}
            <div className="mt-6 flex items-center gap-2">
              {loadingSteps.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 w-2 rounded-full transition-all duration-300 ${
                    index === currentStep 
                      ? "w-6 bg-primary" 
                      : index < currentStep 
                        ? "bg-primary/50" 
                        : "bg-border"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Skeleton Stats */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-lg bg-muted/50 p-3 text-center">
                <Skeleton className="mx-auto h-8 w-16 mb-2" />
                <Skeleton className="mx-auto h-3 w-20" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border bg-card shadow-lg">
        <CardHeader>
          <Skeleton className="h-6 w-40" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-full mb-4" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
