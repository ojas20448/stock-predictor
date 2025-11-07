import type { StockData, ChartDataPoint } from "./types"
import {
  calculateEMA,
  calculateRSI,
  calculateMACD,
  calculateBollingerBands,
  calculateStochastic,
  calculateATR,
  calculateOBV,
  calculateVWAP,
  calculateADX,
} from "./indicators"

function getApiHeaders(): HeadersInit {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  }

  // Get API key from localStorage if available (client-side only)
  if (typeof window !== "undefined") {
    const apiKey = localStorage.getItem("alpha_vantage_api_key")
    if (apiKey) {
      headers["x-api-key"] = apiKey
    }
  }

  return headers
}

export async function fetchStockData(ticker: string, interval = "15m"): Promise<ChartDataPoint[]> {
  try {
    console.log("[v0] Fetching stock data for:", ticker)

    const response = await fetch(`/api/stock/intraday/${ticker}`, {
      headers: getApiHeaders(),
    })

    if (!response.ok) {
      const error = await response.json()
      console.error("[v0] API error:", error)
      throw new Error(error.error || "Failed to fetch stock data")
    }

    const { data: stockData } = await response.json()
    console.log("[v0] Received", stockData.length, "data points")

    // Calculate indicators
    return calculateIndicators(stockData)
  } catch (error) {
    console.error("[v0] Error fetching stock data:", error)
    // Fallback to mock data if API fails
    console.log("[v0] Falling back to mock data")
    const stockData = generateMockStockData(30)
    return calculateIndicators(stockData)
  }
}

export async function fetchStockQuote(ticker: string) {
  try {
    const response = await fetch(`/api/stock/quote/${ticker}`, {
      headers: getApiHeaders(),
    })

    if (!response.ok) {
      throw new Error("Failed to fetch quote")
    }

    const { quote } = await response.json()
    return quote
  } catch (error) {
    console.error("[v0] Error fetching quote:", error)
    return null
  }
}

// Generate realistic mock stock data for demo/fallback purposes
export function generateMockStockData(days = 30): StockData[] {
  const data: StockData[] = []
  let basePrice = 150 + Math.random() * 50
  const now = new Date()

  for (let i = days * 96; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 15 * 60 * 1000)

    const volatility = 0.02
    const trend = Math.sin(i / 100) * 0.001
    const change = (Math.random() - 0.5) * volatility + trend
    basePrice = basePrice * (1 + change)

    const open = basePrice
    const high = basePrice * (1 + Math.random() * 0.01)
    const low = basePrice * (1 - Math.random() * 0.01)
    const close = low + Math.random() * (high - low)
    const volume = Math.floor(1000000 + Math.random() * 2000000)

    data.push({
      timestamp: timestamp.toISOString(),
      open,
      high,
      low,
      close,
      volume,
    })

    basePrice = close
  }

  return data
}

export function calculateIndicators(stockData: StockData[]): ChartDataPoint[] {
  const closePrices = stockData.map((d) => d.close)
  const highPrices = stockData.map((d) => d.high)
  const lowPrices = stockData.map((d) => d.low)
  const volumes = stockData.map((d) => d.volume)

  const ema8 = calculateEMA(closePrices, 8)
  const ema20 = calculateEMA(closePrices, 20)
  const ema50 = calculateEMA(closePrices, 50)
  const rsi14 = calculateRSI(closePrices, 14)
  const { macd, signal, histogram } = calculateMACD(closePrices)
  const { upper: bbUpper, middle: bbMiddle, lower: bbLower } = calculateBollingerBands(closePrices)
  const { k: stochK, d: stochD } = calculateStochastic(highPrices, lowPrices, closePrices)
  const atr = calculateATR(highPrices, lowPrices, closePrices)
  const obv = calculateOBV(closePrices, volumes)
  const vwap = calculateVWAP(highPrices, lowPrices, closePrices, volumes)
  const { adx, plusDI, minusDI } = calculateADX(highPrices, lowPrices, closePrices)

  return stockData.map((data, i) => ({
    ...data,
    ema8: ema8[i] || data.close,
    ema20: ema20[i] || data.close,
    ema50: ema50[i] || data.close,
    rsi14: rsi14[i] || 50,
    macd: macd[i] || 0,
    macdSignal: signal[i] || 0,
    macdHistogram: histogram[i] || 0,
    bollingerUpper: bbUpper[i],
    bollingerMiddle: bbMiddle[i],
    bollingerLower: bbLower[i],
    stochasticK: stochK[i],
    stochasticD: stochD[i],
    atr: atr[i],
    obv: obv[i],
    vwap: vwap[i],
    adx: adx[i],
    plusDI: plusDI[i],
    minusDI: minusDI[i],
  }))
}

export const AVAILABLE_TICKERS = [
  { symbol: "AAPL", name: "Apple Inc." },
  { symbol: "GOOGL", name: "Alphabet Inc." },
  { symbol: "MSFT", name: "Microsoft Corporation" },
  { symbol: "AMZN", name: "Amazon.com Inc." },
  { symbol: "TSLA", name: "Tesla Inc." },
  { symbol: "NVDA", name: "NVIDIA Corporation" },
]
