"use client"

import { useState, useEffect, useCallback } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { UploadBox } from "@/components/upload-box"
import { ResultCard } from "@/components/result-card"
import { ExplanationPanel, type FlaggedSentence } from "@/components/explanation-panel"
import { HistoryTable, type HistoryItem } from "@/components/history-table"
import { AnalysisLoading } from "@/components/analysis-loading"
import { PdfExport } from "@/components/pdf-export"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { 
  ArrowUp, 
  Sparkles, 
  Shield, 
  FileSearch, 
  Zap, 
  Clock,
  Timer,
  Ban,
  BarChart3
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import {
  type AnalysisResult,
  saveAnalysis,
  getAnalysisHistory,
  getAnalysisById,
  deleteAnalysis,
  clearHistory,
  historyToTableItems,
  canAnalyzeToday,
  incrementDailyUsage,
  getRemainingAnalyses,
  getDailyLimit,
} from "@/lib/analysis-store"
import { TechStackSection } from "@/components/tech-stack-section"

interface AnalysisResponse {
  success: boolean
  fileName: string
  score: number
  totalSentences: number
  flaggedSentences: FlaggedSentence[]
  originalText: string
  overallExplanation: string
  analyzedAt: string
  error?: string
}

export default function HomePage() {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [remainingAnalyses, setRemainingAnalyses] = useState(getDailyLimit())
  const { toast } = useToast()

  // Load history and daily usage on mount
  useEffect(() => {
    const loadedHistory = getAnalysisHistory()
    setHistory(historyToTableItems(loadedHistory))
    setRemainingAnalyses(getRemainingAnalyses())
  }, [])

  // Show back to top button on scroll
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const handleFileUpload = useCallback(async (file: File) => {
    // Check daily limit
    if (!canAnalyzeToday()) {
      toast({
        title: "Daily Limit Reached",
        description: `You've used all ${getDailyLimit()} free analyses for today. Come back tomorrow!`,
        variant: "destructive",
      })
      return
    }

    setIsUploading(true)
    setUploadProgress(0)
    setCurrentResult(null)

    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + Math.random() * 15
      })
    }, 500)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      })

      clearInterval(progressInterval)
      setUploadProgress(100)

      const data: AnalysisResponse = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Analysis failed")
      }

      const result: AnalysisResult = {
        id: `analysis-${Date.now()}`,
        fileName: data.fileName,
        score: data.score,
        totalSentences: data.totalSentences,
        flaggedSentences: data.flaggedSentences,
        originalText: data.originalText,
        overallExplanation: data.overallExplanation,
        analyzedAt: new Date(data.analyzedAt),
      }

      // Save to history and update daily usage
      saveAnalysis(result)
      incrementDailyUsage()
      setHistory(historyToTableItems(getAnalysisHistory()))
      setRemainingAnalyses(getRemainingAnalyses())
      setCurrentResult(result)

      toast({
        title: "Analysis Complete",
        description: `Your essay has been analyzed with a ${result.score}% AI detection score.`,
      })

      // Scroll to results
      setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth" })
      }, 300)

    } catch (error) {
      console.error("Upload error:", error)
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
    }
  }, [toast])

  const handleViewHistory = useCallback((id: string) => {
    const result = getAnalysisById(id)
    if (result) {
      setCurrentResult(result)
      setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth" })
      }, 100)
    }
  }, [])

  const handleDeleteHistory = useCallback((id: string) => {
    deleteAnalysis(id)
    setHistory(historyToTableItems(getAnalysisHistory()))
    if (currentResult?.id === id) {
      setCurrentResult(null)
    }
    toast({
      title: "Analysis Deleted",
      description: "The analysis has been removed from your history.",
    })
  }, [currentResult, toast])

  const handleClearHistory = useCallback(() => {
    clearHistory()
    setHistory([])
    setCurrentResult(null)
    toast({
      title: "History Cleared",
      description: "All analysis history has been removed.",
    })
  }, [toast])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-background to-muted/30">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
          <div className="container mx-auto px-4 py-16 md:py-24 relative">
            <div className="max-w-3xl mx-auto text-center space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground">
                <Sparkles className="h-4 w-4 text-primary" />
                <span>The Academic Firewall Against AI-Assisted Cheating</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-serif text-foreground text-balance">
                AI Integrity{" "}
                <span className="text-primary">Guard</span>
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-balance leading-relaxed">
                Detect AI-generated content, writing manipulation, and academic misconduct with transparent, 
                sentence-level AI analysis — built for the age of generative AI.
              </p>

              {/* Features */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 max-w-2xl mx-auto">
                <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-foreground text-sm">AI Detection</p>
                    <p className="text-xs text-muted-foreground">Generative AI models</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <FileSearch className="h-5 w-5 text-primary" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-foreground text-sm">Risk Analysis</p>
                    <p className="text-xs text-muted-foreground">Sentence-level insights</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Zap className="h-5 w-5 text-primary" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-foreground text-sm">Instant Reports</p>
                    <p className="text-xs text-muted-foreground">Instructor-friendly</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-16 md:py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold font-serif text-foreground mb-4">
                How It Works
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-balance">
                Three simple steps to analyze your essays for AI-generated content
              </p>
            </div>

            <div className="max-w-4xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="relative flex flex-col items-center text-center group">
                  <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <span className="text-2xl font-bold text-primary">1</span>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-card border-2 border-border flex items-center justify-center mb-3 shadow-lg">
                    <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-foreground text-lg mb-2">Upload Essay</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Drag and drop your PDF or TXT file into the upload area
                  </p>
                  <div className="hidden md:block absolute top-8 -right-4 w-8 h-px bg-border" />
                </div>

                <div className="relative flex flex-col items-center text-center group">
                  <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <span className="text-2xl font-bold text-primary">2</span>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-card border-2 border-border flex items-center justify-center mb-3 shadow-lg">
                    <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-foreground text-lg mb-2">AI Analysis</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Our GPT-4 powered system analyzes each sentence for AI patterns
                  </p>
                  <div className="hidden md:block absolute top-8 -right-4 w-8 h-px bg-border" />
                </div>

                <div className="relative flex flex-col items-center text-center group">
                  <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <span className="text-2xl font-bold text-primary">3</span>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-card border-2 border-border flex items-center justify-center mb-3 shadow-lg">
                    <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-foreground text-lg mb-2">Get Results</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    View detailed report with flagged sentences and download as PDF
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Upload Section */}
        <section id="upload" className="py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-2xl md:text-3xl font-bold font-serif text-foreground mb-2">
                  Analyze an Academic Submission
                </h2>
                <p className="text-muted-foreground mb-4">
                  Upload a student essay or assignment to assess AI-assisted writing risks
                </p>
                <div className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
                  remainingAnalyses > 0 
                    ? "bg-primary/10 text-primary border border-primary/20" 
                    : "bg-destructive/10 text-destructive border border-destructive/20"
                }`}>
                  <Clock className="h-4 w-4" />
                  <span>
                    {remainingAnalyses > 0 
                      ? `Free academic preview — ${remainingAnalyses} daily analyses remaining`
                      : "Daily limit reached — resets at midnight"
                    }
                  </span>
                </div>
              </div>
              
              <UploadBox 
                onFileUpload={handleFileUpload}
                isUploading={isUploading}
                uploadProgress={uploadProgress}
                disabled={remainingAnalyses === 0}
              />
            </div>
          </div>
        </section>

        {/* Results Section */}
        {(isUploading || currentResult) && (
          <section id="results" className="py-12 md:py-16 bg-muted/30">
            <div className="container mx-auto px-4">
              <div className="max-w-4xl mx-auto space-y-6">
                {isUploading ? (
                  <AnalysisLoading />
                ) : currentResult && (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <h2 className="text-2xl md:text-3xl font-bold font-serif text-foreground">
                        Analysis Results
                      </h2>
                      <PdfExport
                        fileName={currentResult.fileName}
                        score={currentResult.score}
                        analyzedAt={currentResult.analyzedAt}
                        totalSentences={currentResult.totalSentences}
                        flaggedSentences={currentResult.flaggedSentences}
                        originalText={currentResult.originalText}
                        overallExplanation={currentResult.overallExplanation}
                      />
                    </div>
                    
                    <ResultCard
                      fileName={currentResult.fileName}
                      score={currentResult.score}
                      analyzedAt={currentResult.analyzedAt}
                      totalSentences={currentResult.totalSentences}
                      flaggedSentences={currentResult.flaggedSentences.length}
                    />
                    
                    <ExplanationPanel
                      originalText={currentResult.originalText}
                      flaggedSentences={currentResult.flaggedSentences}
                      overallExplanation={currentResult.overallExplanation}
                    />
                  </>
                )}
              </div>
            </div>
          </section>
        )}

        {/* History Section */}
        <section id="history" className="py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <HistoryTable
                items={history}
                onView={handleViewHistory}
                onDelete={handleDeleteHistory}
                onClear={handleClearHistory}
              />
            </div>
          </div>
        </section>

        {/* Benefits Section - Why Use It */}
        <section className="py-16 md:py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold font-serif text-foreground mb-4">
                Why Use AI Integrity Guard?
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-balance">
                More than just AI detection - a complete solution for maintaining academic standards
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              <Card className="group relative overflow-hidden border-border bg-card hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="rounded-xl bg-primary/10 p-3 w-fit mb-4 group-hover:bg-primary/20 transition-colors">
                    <Timer className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground text-lg mb-2">Save Time Grading</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Quickly identify AI-generated content without reading every sentence manually. Focus on what matters.
                  </p>
                </CardContent>
              </Card>

              <Card className="group relative overflow-hidden border-border bg-card hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="rounded-xl bg-primary/10 p-3 w-fit mb-4 group-hover:bg-primary/20 transition-colors">
                    <Ban className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground text-lg mb-2">Prevent Dishonesty</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Deter students from submitting AI-generated work by implementing proactive detection measures.
                  </p>
                </CardContent>
              </Card>

              <Card className="group relative overflow-hidden border-border bg-card hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="rounded-xl bg-primary/10 p-3 w-fit mb-4 group-hover:bg-primary/20 transition-colors">
                    <BarChart3 className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground text-lg mb-2">Detailed Insights</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Get sentence-level analysis with confidence scores and explanations for every flagged section.
                  </p>
                </CardContent>
              </Card>

              <Card className="group relative overflow-hidden border-border bg-card hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="rounded-xl bg-primary/10 p-3 w-fit mb-4 group-hover:bg-primary/20 transition-colors">
                    <FileSearch className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground text-lg mb-2">PDF Reports</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Generate professional downloadable reports to share with colleagues or include in records.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Why This Matters Section */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-3xl md:text-4xl font-bold font-serif text-foreground mb-6">
                Why This Matters
              </h2>
              <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
                <p>
                  Generative AI has changed how students write — but academic integrity tools haven&apos;t kept up.
                </p>
                <p>
                  <span className="text-foreground font-medium">AI Integrity Guard</span> helps institutions adapt by offering 
                  explainable AI analysis that supports educators instead of replacing them.
                </p>
                <p className="text-base italic border-l-4 border-primary pl-4 text-left">
                  &quot;Our goal is decision support, not punishment — empowering educators with transparent insights 
                  to have meaningful conversations about academic integrity.&quot;
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Technology Stack Section */}
        <TechStackSection />
      </main>

      <Footer />
      <Toaster />

      {/* Back to Top Button */}
      {showBackToTop && (
        <Button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 rounded-full shadow-lg z-50 h-12 w-12 p-0"
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-5 w-5" />
        </Button>
      )}
    </div>
  )
}
