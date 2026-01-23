"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

interface ConfidenceGaugeProps {
  score: number
  size?: "sm" | "md" | "lg"
  animated?: boolean
}

export function ConfidenceGauge({ score, size = "md", animated = true }: ConfidenceGaugeProps) {
  const [displayScore, setDisplayScore] = useState(animated ? 0 : score)

  useEffect(() => {
    if (!animated) {
      setDisplayScore(score)
      return
    }

    const duration = 1500
    const steps = 60
    const increment = score / steps
    let current = 0

    const timer = setInterval(() => {
      current += increment
      if (current >= score) {
        setDisplayScore(score)
        clearInterval(timer)
      } else {
        setDisplayScore(Math.round(current))
      }
    }, duration / steps)

    return () => clearInterval(timer)
  }, [score, animated])

  const getScoreColor = (value: number) => {
    if (value < 30) return { stroke: "var(--success)", text: "text-success", label: "Likely Human" }
    if (value < 60) return { stroke: "var(--warning)", text: "text-warning", label: "Mixed Content" }
    return { stroke: "var(--destructive)", text: "text-destructive", label: "Likely AI" }
  }

  const sizeConfig = {
    sm: { width: 120, strokeWidth: 8, fontSize: "text-2xl", labelSize: "text-xs" },
    md: { width: 180, strokeWidth: 10, fontSize: "text-4xl", labelSize: "text-sm" },
    lg: { width: 240, strokeWidth: 12, fontSize: "text-5xl", labelSize: "text-base" }
  }

  const config = sizeConfig[size]
  const radius = (config.width - config.strokeWidth) / 2
  const circumference = radius * Math.PI
  const strokeDashoffset = circumference - (displayScore / 100) * circumference

  const { stroke, text, label } = getScoreColor(displayScore)

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: config.width, height: config.width / 2 + 20 }}>
        <svg
          width={config.width}
          height={config.width / 2 + 10}
          viewBox={`0 0 ${config.width} ${config.width / 2 + 10}`}
          className="overflow-visible"
        >
          {/* Background arc */}
          <path
            d={`M ${config.strokeWidth / 2} ${config.width / 2} A ${radius} ${radius} 0 0 1 ${config.width - config.strokeWidth / 2} ${config.width / 2}`}
            fill="none"
            stroke="var(--border)"
            strokeWidth={config.strokeWidth}
            strokeLinecap="round"
          />
          {/* Progress arc */}
          <path
            d={`M ${config.strokeWidth / 2} ${config.width / 2} A ${radius} ${radius} 0 0 1 ${config.width - config.strokeWidth / 2} ${config.width / 2}`}
            fill="none"
            stroke={stroke}
            strokeWidth={config.strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-300"
            style={{
              transformOrigin: 'center',
            }}
          />
        </svg>
        
        {/* Score display */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-0">
          <span className={cn("font-bold font-serif", config.fontSize, text)}>
            {displayScore}%
          </span>
        </div>
      </div>
      
      <div className="text-center">
        <p className={cn("font-semibold font-serif", config.labelSize, text)}>
          {label}
        </p>
        <p className={cn("text-muted-foreground", size === "sm" ? "text-xs" : "text-sm")}>
          AI Detection Confidence
        </p>
      </div>
    </div>
  )
}
