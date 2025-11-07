import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: Promise<{ ticker: string }> }) {
  try {
    const { ticker } = await params

    const clientApiKey = request.headers.get("x-api-key")
    const apiKey = clientApiKey || process.env.ALPHA_VANTAGE_API_KEY

    if (!apiKey) {
      console.error("[v0] ALPHA_VANTAGE_API_KEY not configured")
      return NextResponse.json({ error: "API key not configured" }, { status: 500 })
    }

    // Fetch intraday data from Alpha Vantage
    const url = `https://www.alphavantage.co/query?function=TIME_SERIES_INTRADAY&symbol=${ticker}&interval=15min&outputsize=full&apikey=${apiKey}`

    console.log("[v0] Fetching stock data for:", ticker)
    const response = await fetch(url)
    const data = await response.json()

    if (data["Error Message"]) {
      console.error("[v0] Alpha Vantage error:", data["Error Message"])
      return NextResponse.json({ error: "Invalid ticker symbol" }, { status: 400 })
    }

    if (data["Note"]) {
      console.error("[v0] API limit reached:", data["Note"])
      return NextResponse.json({ error: "API rate limit reached" }, { status: 429 })
    }

    const timeSeries = data["Time Series (15min)"]
    if (!timeSeries) {
      console.error("[v0] No time series data available")
      return NextResponse.json({ error: "No data available" }, { status: 404 })
    }

    // Transform Alpha Vantage data to our format
    const stockData = Object.entries(timeSeries)
      .map(([timestamp, values]: [string, any]) => ({
        timestamp,
        open: Number.parseFloat(values["1. open"]),
        high: Number.parseFloat(values["2. high"]),
        low: Number.parseFloat(values["3. low"]),
        close: Number.parseFloat(values["4. close"]),
        volume: Number.parseInt(values["5. volume"], 10),
      }))
      .reverse() // Reverse to get chronological order

    console.log("[v0] Successfully fetched", stockData.length, "data points")
    return NextResponse.json({ data: stockData })
  } catch (error) {
    console.error("[v0] Error fetching stock data:", error)
    return NextResponse.json({ error: "Failed to fetch stock data" }, { status: 500 })
  }
}
