import type { FlaggedSentence } from "@/components/explanation-panel"
import type { HistoryItem } from "@/components/history-table"

export interface AnalysisResult {
  id: string
  fileName: string
  score: number
  totalSentences: number
  flaggedSentences: FlaggedSentence[]
  originalText: string
  overallExplanation: string
  analyzedAt: Date
}

interface DailyUsage {
  date: string
  count: number
}

const STORAGE_KEY = "ai-integrity-guard-history"
const USAGE_KEY = "ai-integrity-guard-daily-usage"
const MAX_HISTORY_ITEMS = 10
const DAILY_LIMIT = 5

// Helper to safely access localStorage
function getStorage(): Storage | null {
  if (typeof window !== "undefined") {
    return window.localStorage
  }
  return null
}

export function saveAnalysis(analysis: AnalysisResult): void {
  const storage = getStorage()
  if (!storage) return

  try {
    const existing = getAnalysisHistory()
    const updated = [analysis, ...existing].slice(0, MAX_HISTORY_ITEMS)
    storage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch (error) {
    console.error("Error saving analysis:", error)
  }
}

export function getAnalysisHistory(): AnalysisResult[] {
  const storage = getStorage()
  if (!storage) return []

  try {
    const data = storage.getItem(STORAGE_KEY)
    if (!data) return []
    
    const parsed = JSON.parse(data) as Array<{
      id: string
      fileName: string
      score: number
      totalSentences: number
      flaggedSentences: FlaggedSentence[]
      originalText: string
      overallExplanation: string
      analyzedAt: string
    }>
    
    return parsed.map(item => ({
      ...item,
      analyzedAt: new Date(item.analyzedAt)
    }))
  } catch (error) {
    console.error("Error loading analysis history:", error)
    return []
  }
}

export function getAnalysisById(id: string): AnalysisResult | null {
  const history = getAnalysisHistory()
  return history.find(item => item.id === id) || null
}

export function deleteAnalysis(id: string): void {
  const storage = getStorage()
  if (!storage) return

  try {
    const existing = getAnalysisHistory()
    const updated = existing.filter(item => item.id !== id)
    storage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch (error) {
    console.error("Error deleting analysis:", error)
  }
}

export function clearHistory(): void {
  const storage = getStorage()
  if (!storage) return

  try {
    storage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error("Error clearing history:", error)
  }
}

export function historyToTableItems(history: AnalysisResult[]): HistoryItem[] {
  return history.map(item => ({
    id: item.id,
    fileName: item.fileName,
    score: item.score,
    analyzedAt: item.analyzedAt,
    totalSentences: item.totalSentences,
    flaggedSentences: item.flaggedSentences.length,
  }))
}

// Daily usage tracking functions
function getTodayDate(): string {
  return new Date().toISOString().split("T")[0]
}

export function getDailyUsage(): DailyUsage {
  const storage = getStorage()
  if (!storage) return { date: getTodayDate(), count: 0 }

  try {
    const data = storage.getItem(USAGE_KEY)
    if (!data) return { date: getTodayDate(), count: 0 }
    
    const parsed = JSON.parse(data) as DailyUsage
    const today = getTodayDate()
    
    // Reset if it's a new day
    if (parsed.date !== today) {
      return { date: today, count: 0 }
    }
    
    return parsed
  } catch (error) {
    console.error("Error loading daily usage:", error)
    return { date: getTodayDate(), count: 0 }
  }
}

export function incrementDailyUsage(): void {
  const storage = getStorage()
  if (!storage) return

  try {
    const usage = getDailyUsage()
    const today = getTodayDate()
    
    const updated: DailyUsage = {
      date: today,
      count: usage.date === today ? usage.count + 1 : 1
    }
    
    storage.setItem(USAGE_KEY, JSON.stringify(updated))
  } catch (error) {
    console.error("Error updating daily usage:", error)
  }
}

export function canAnalyzeToday(): boolean {
  const usage = getDailyUsage()
  return usage.count < DAILY_LIMIT
}

export function getRemainingAnalyses(): number {
  const usage = getDailyUsage()
  return Math.max(0, DAILY_LIMIT - usage.count)
}

export function getDailyLimit(): number {
  return DAILY_LIMIT
}
