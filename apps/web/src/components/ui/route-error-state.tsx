type ErrorStateProps = {
  code: number
  message: string
}

export function ErrorState({ code, message }: ErrorStateProps) {
  return (
    <section className="flex min-h-screen items-center justify-center px-space-page-x py-space-page-y">
      <div className="w-full max-w-2xl rounded-panel border border-danger/30 bg-danger/10 p-space-card text-dangerForeground shadow-surface">
        <p className="text-sm uppercase tracking-[0.2em] text-danger">
          Error — {code}
        </p>
        <p className="mt-space-sm text-lg">{message}</p>
      </div>
    </section>
  )
}
