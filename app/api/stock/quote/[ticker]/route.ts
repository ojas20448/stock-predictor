import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: Promise<{ ticker: string }> }) {
  try {
    const { ticker } = await params

    const clientApiKey = request.headers.get("x-api-key")
    const apiKey = clientApiKey || process.env.ALPHA_VANTAGE_API_KEY

    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured" }, { status: 500 })
    }

    // Fetch quote data from Alpha Vantage
    const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${ticker}&apikey=${apiKey}`

    const response = await fetch(url)
    const data = await response.json()

    if (data["Error Message"]) {
      return NextResponse.json({ error: "Invalid ticker symbol" }, { status: 400 })
    }

    const quote = data["Global Quote"]
    if (!quote) {
      return NextResponse.json({ error: "No quote data available" }, { status: 404 })
    }

    // Transform to our format
    const quoteData = {
      symbol: quote["01. symbol"],
      price: Number.parseFloat(quote["05. price"]),
      change: Number.parseFloat(quote["09. change"]),
      changePercent: quote["10. change percent"],
      volume: Number.parseInt(quote["06. volume"], 10),
      latestTradingDay: quote["07. latest trading day"],
      previousClose: Number.parseFloat(quote["08. previous close"]),
      open: Number.parseFloat(quote["02. open"]),
      high: Number.parseFloat(quote["03. high"]),
      low: Number.parseFloat(quote["04. low"]),
    }

    return NextResponse.json({ quote: quoteData })
  } catch (error) {
    console.error("[v0] Error fetching quote:", error)
    return NextResponse.json({ error: "Failed to fetch quote" }, { status: 500 })
  }
}
