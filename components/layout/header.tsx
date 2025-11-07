import { ApiKeyDialog } from "@/components/settings/api-key-dialog"

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center px-4 lg:px-6">
        <div className="flex items-center gap-2 font-semibold">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <svg className="h-5 w-5 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <span className="text-lg">StockAI</span>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <ApiKeyDialog />
          <div className="text-sm text-muted-foreground hidden md:block">AI-Powered Stock Predictions</div>
        </div>
      </div>
    </header>
  )
}
