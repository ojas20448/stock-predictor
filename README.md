# Stock Trend Predictor - AI-Powered Technical Analysis

An advanced stock prediction application using real-time market data, technical indicators, and AI-powered trend analysis.

## Features

- Real-time stock data from Alpha Vantage API
- Advanced technical indicators (EMA, RSI, MACD, Bollinger Bands, Stochastic, ATR, OBV, VWAP, ADX)
- AI-powered trend predictions using Vercel AI SDK
- Interactive candlestick and line charts
- Performance analytics and backtesting
- Dark theme with light chart backgrounds for optimal visibility

## Setup Instructions

### 1. Get Your Free Alpha Vantage API Key

1. Visit [Alpha Vantage](https://www.alphavantage.co/support/#api-key)
2. Enter your email address
3. Click "GET FREE API KEY"
4. Copy your API key

### 2. Configure API Key in the App

When you first open the application, a dialog will prompt you to enter your API key. You can also access this dialog anytime by clicking the "API Settings" button in the header.

**Option A: Using the UI (Recommended)**
- Click "API Settings" in the header
- Paste your API key
- Click "Save Key"
- The app will reload with real stock data

**Option B: Using Environment Variables**
- Add your API key to the environment variables:
  - Key: `ALPHA_VANTAGE_API_KEY`
  - Value: Your API key from Alpha Vantage

### 3. API Rate Limits

Free tier includes:
- 25 API requests per day
- 5 API requests per minute

If you exceed the rate limit or don't configure an API key, the app will automatically fall back to mock data for demonstration purposes.

## Available Stock Tickers

- AAPL - Apple Inc.
- GOOGL - Alphabet Inc.
- MSFT - Microsoft Corporation
- AMZN - Amazon.com Inc.
- TSLA - Tesla Inc.
- NVDA - NVIDIA Corporation

## Technology Stack

- Next.js 16 with App Router
- React 19
- TypeScript
- Tailwind CSS v4
- Recharts for data visualization
- Alpha Vantage API for market data

## Local Development

The app runs entirely in the browser using the "Next.js" runtime. Simply open the app and start exploring stock trends!

