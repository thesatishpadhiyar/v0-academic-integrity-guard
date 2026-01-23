import { generateObject } from "ai"
import { openai } from "@ai-sdk/openai"
import { z } from "zod"
import { extractText, getDocumentProxy } from "unpdf"
import pdfParse from "pdf-parse" // Declare the pdfParse variable

// Define the schema for analysis results
const AnalysisResultSchema = z.object({
  overallScore: z.number().min(0).max(100).describe("Overall AI detection confidence score from 0-100"),
  overallExplanation: z.string().describe("Detailed explanation of the analysis findings"),
  sentences: z.array(z.object({
    text: z.string().describe("The sentence text"),
    confidence: z.number().min(0).max(100).describe("AI confidence score for this sentence"),
    reason: z.string().describe("Reason why this sentence was flagged"),
    isAI: z.boolean().describe("Whether this sentence is likely AI-generated"),
    startIndex: z.number().describe("Start character index in original text"),
    endIndex: z.number().describe("End character index in original text"),
  })).describe("Analysis of individual sentences"),
})

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return Response.json(
        { error: "No file provided" },
        { status: 400 }
      )
    }

    // Validate file type
    const validTypes = ["application/pdf", "text/plain"]
    if (!validTypes.includes(file.type) && !file.name.endsWith(".txt") && !file.name.endsWith(".pdf")) {
      return Response.json(
        { error: "Invalid file type. Please upload a PDF or TXT file." },
        { status: 400 }
      )
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return Response.json(
        { error: "File size must be less than 10MB" },
        { status: 400 }
      )
    }

    // Extract text from file
    let text: string

    if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
      // For PDF files, use unpdf library
      const arrayBuffer = await file.arrayBuffer()
      const uint8Array = new Uint8Array(arrayBuffer)
      
      try {
        const pdf = await getDocumentProxy(uint8Array)
        const { text: pdfText } = await extractText(pdf, { mergePages: true })
        text = pdfText
      } catch (pdfError) {
        console.error("[v0] PDF parsing error:", pdfError)
        return Response.json(
          { error: "Could not parse PDF file. Please ensure it's a valid PDF with text content." },
          { status: 400 }
        )
      }
    } else {
      text = await file.text()
    }

    if (!text || text.trim().length < 50) {
      return Response.json(
        { error: "Could not extract enough text from the file. Please ensure the file contains readable text." },
        { status: 400 }
      )
    }

    // Truncate if too long (keep first ~10000 characters for analysis)
    const truncatedText = text.slice(0, 10000)

    // Use AI to analyze the text
    const { object: analysis } = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: AnalysisResultSchema,
      prompt: `You are an expert AI content detector. Analyze the following text to determine if it was written by AI or a human.

For each sentence, evaluate:
1. Writing patterns typical of AI (repetitive structures, overly formal language, lack of personal voice)
2. Vocabulary usage (AI tends to use certain phrases like "delve", "crucial", "it's important to note")
3. Logical flow and transitions (AI often uses predictable transition patterns)
4. Emotional authenticity and personal anecdotes
5. Sentence complexity variation (humans typically vary more)

Provide:
- An overall confidence score (0-100) where higher means more likely AI-generated
- A detailed explanation of your findings
- Analysis of each sentence with confidence scores and reasons

Be thorough but fair. Not all polished writing is AI-generated, and not all imperfect writing is human.

TEXT TO ANALYZE:
"""
${truncatedText}
"""

Important: For startIndex and endIndex, provide the actual character positions in the original text where each sentence begins and ends.`,
      maxOutputTokens: 4000,
      temperature: 0.3,
    })

    // Filter to only flagged sentences (confidence >= 40%)
    const flaggedSentences = analysis.sentences
      .filter(s => s.isAI && s.confidence >= 40)
      .map((s, index) => ({
        id: `sentence-${index}`,
        text: s.text,
        confidence: s.confidence,
        reason: s.reason,
        startIndex: s.startIndex,
        endIndex: s.endIndex,
      }))

    return Response.json({
      success: true,
      fileName: file.name,
      score: analysis.overallScore,
      totalSentences: analysis.sentences.length,
      flaggedSentences,
      originalText: truncatedText,
      overallExplanation: analysis.overallExplanation,
      analyzedAt: new Date().toISOString(),
    })

  } catch (error) {
    console.error("[v0] Analysis error:", error)
    const errorMessage = error instanceof Error ? error.message : "Unknown error"
    console.error("[v0] Error details:", errorMessage)
    return Response.json(
      { error: `Analysis failed: ${errorMessage}` },
      { status: 500 }
    )
  }
}
