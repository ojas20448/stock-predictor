# Stock Trend Predictor - Setup Guide

## Alpha Vantage API Configuration

This application uses the **Alpha Vantage API** to fetch real-time stock market data.

### Getting Your API Key

1. Visit [Alpha Vantage](https://www.alphavantage.co/support/#api-key)
2. Enter your email and click "GET FREE API KEY"
3. Copy your API key

### Adding API Key to v0

The API key has already been added to your environment variables as `ALPHA_VANTAGE_API_KEY`.

You can verify it in the **Vars** section of the sidebar.

### API Limits

**Free Tier:**
- 25 API requests per day
- 5 API requests per minute

**Note:** If you exceed the rate limit, the app will automatically fall back to mock data.

### Supported Stock Tickers

- AAPL (Apple Inc.)
- GOOGL (Alphabet Inc.)
- MSFT (Microsoft Corporation)
- AMZN (Amazon.com Inc.)
- TSLA (Tesla Inc.)
- NVDA (NVIDIA Corporation)

### Features

- ✅ Real-time stock prices from Alpha Vantage
- ✅ 15-minute interval intraday data
- ✅ Technical indicators (EMA, RSI, MACD, Bollinger Bands, etc.)
- ✅ AI-powered trend predictions
- ✅ Automatic fallback to mock data if API fails
- ✅ Beautiful dark theme dashboard

### Testing

Select different stock tickers from the dropdown to see real market data!
