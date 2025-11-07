import { generateText } from "ai"
import type { ChartDataPoint, Prediction } from "./types"
import { generateSignals } from "./indicators"

export async function generateStockPrediction(
  ticker: string,
  data: ChartDataPoint[],
  timeframe = "1h",
): Promise<Prediction> {
  const latest = data[data.length - 1]
  const previous = data.slice(-20) // Last 20 data points for trend analysis

  // Calculate price momentum
  const priceChange = ((latest.close - previous[0].close) / previous[0].close) * 100
  const volatility = calculateRecentVolatility(previous)

  // Generate trading signals from indicators
  const signals = generateSignals({
    rsi: latest.rsi14,
    macd: latest.macd,
    macdSignal: latest.macdSignal,
    close: latest.close,
    ema8: latest.ema8,
    ema20: latest.ema20,
    bollingerUpper: latest.bollingerUpper,
    bollingerLower: latest.bollingerLower,
    stochasticK: latest.stochasticK,
    adx: latest.adx,
  })

  // Prepare context for AI
  const technicalSummary = `
Stock: ${ticker}
Current Price: $${latest.close.toFixed(2)}
Recent Price Change: ${priceChange > 0 ? "+" : ""}${priceChange.toFixed(2)}%
Volatility: ${(volatility * 100).toFixed(2)}%

Technical Indicators:
- RSI (14): ${latest.rsi14.toFixed(2)} ${latest.rsi14 < 30 ? "(Oversold)" : latest.rsi14 > 70 ? "(Overbought)" : "(Neutral)"}
- MACD: ${latest.macd.toFixed(2)} vs Signal: ${latest.macdSignal.toFixed(2)} ${latest.macd > latest.macdSignal ? "(Bullish)" : "(Bearish)"}
- EMA 8: $${latest.ema8.toFixed(2)}
- EMA 20: $${latest.ema20.toFixed(2)}
- EMA 50: $${latest.ema50.toFixed(2)}
- Stochastic %K: ${latest.stochasticK?.toFixed(2) || "N/A"}
- ADX: ${latest.adx?.toFixed(2) || "N/A"} ${(latest.adx || 0) > 25 ? "(Strong Trend)" : "(Weak Trend)"}
- ATR: ${latest.atr?.toFixed(2) || "N/A"}
- Bollinger Bands: Upper: $${latest.bollingerUpper?.toFixed(2) || "N/A"}, Lower: $${latest.bollingerLower?.toFixed(2) || "N/A"}

Active Trading Signals:
${signals.map((s) => `- ${s.type.toUpperCase()}: ${s.reason} (Strength: ${s.strength.toFixed(2)})`).join("\n")}

Timeframe: ${timeframe}
  `.trim()

  try {
    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      system: `You are an expert stock market analyst with deep knowledge of technical analysis. 
Analyze the provided technical indicators and provide a trading recommendation.

You must respond in the following JSON format:
{
  "signal": "buy" | "hold" | "sell",
  "confidence": 0.0-1.0,
  "probabilities": {
    "buy": 0.0-1.0,
    "hold": 0.0-1.0,
    "sell": 0.0-1.0
  },
  "explanation": "Brief explanation of your analysis and recommendation"
}

Consider:
- RSI levels (oversold <30, overbought >70)
- MACD crossovers and divergence
- EMA trends and crossovers
- Price position relative to Bollinger Bands
- Stochastic momentum
- ADX for trend strength
- Volume patterns and OBV
- Overall market context

Be conservative with confidence levels. Only give high confidence (>0.8) when multiple indicators strongly align.`,
      prompt: technicalSummary,
    })

    // Parse AI response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error("Invalid AI response format")
    }

    const aiResponse = JSON.parse(jsonMatch[0])

    const prediction: Prediction = {
      id: `${ticker}-${Date.now()}`,
      ticker,
      timestamp: latest.timestamp,
      timeframe,
      signal: aiResponse.signal,
      confidence: aiResponse.confidence,
      probabilities: aiResponse.probabilities,
      explanation: aiResponse.explanation,
    }

    return prediction
  } catch (error) {
    console.error("[v0] AI prediction error:", error)

    // Fallback to rule-based prediction
    return generateRuleBasedPrediction(ticker, latest, signals, timeframe)
  }
}

function calculateRecentVolatility(data: ChartDataPoint[]): number {
  const returns: number[] = []
  for (let i = 1; i < data.length; i++) {
    returns.push(Math.log(data[i].close / data[i - 1].close))
  }

  const mean = returns.reduce((sum, val) => sum + val, 0) / returns.length
  const variance = returns.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / returns.length

  return Math.sqrt(variance)
}

function generateRuleBasedPrediction(
  ticker: string,
  latest: ChartDataPoint,
  signals: ReturnType<typeof generateSignals>,
  timeframe: string,
): Prediction {
  // Count signal types
  const buySignals = signals.filter((s) => s.type === "buy")
  const sellSignals = signals.filter((s) => s.type === "sell")

  // Calculate weighted scores
  const buyScore = buySignals.reduce((sum, s) => sum + s.strength, 0)
  const sellScore = sellSignals.reduce((sum, s) => sum + s.strength, 0)
  const totalScore = buyScore + sellScore

  let signal: "buy" | "hold" | "sell"
  let confidence: number
  let explanation: string

  if (totalScore === 0) {
    signal = "hold"
    confidence = 0.5
    explanation = "No strong signals detected. Market conditions are neutral."
  } else if (buyScore > sellScore * 1.5) {
    signal = "buy"
    confidence = Math.min(0.85, buyScore / (totalScore + 1))
    explanation = `Multiple bullish signals detected: ${buySignals.map((s) => s.reason).join(", ")}`
  } else if (sellScore > buyScore * 1.5) {
    signal = "sell"
    confidence = Math.min(0.85, sellScore / (totalScore + 1))
    explanation = `Multiple bearish signals detected: ${sellSignals.map((s) => s.reason).join(", ")}`
  } else {
    signal = "hold"
    confidence = 0.6
    explanation = "Mixed signals detected. Recommend waiting for clearer trend confirmation."
  }

  return {
    id: `${ticker}-${Date.now()}`,
    ticker,
    timestamp: latest.timestamp,
    timeframe,
    signal,
    confidence,
    probabilities: {
      buy: signal === "buy" ? confidence : (1 - confidence) / 2,
      hold: signal === "hold" ? confidence : (1 - confidence) / 2,
      sell: signal === "sell" ? confidence : (1 - confidence) / 2,
    },
    explanation,
  }
}

export async function batchGeneratePredictions(
  tickers: string[],
  dataMap: Record<string, ChartDataPoint[]>,
  timeframe = "1h",
): Promise<Prediction[]> {
  const predictions = await Promise.all(
    tickers.map((ticker) => generateStockPrediction(ticker, dataMap[ticker], timeframe)),
  )
  return predictions
}
