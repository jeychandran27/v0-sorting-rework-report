"use client"

import { useEffect, useState } from "react"
import { format } from "date-fns"

export function LiveClock() {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    setNow(new Date())
    const interval = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  if (!now) return null

  return (
    <div className="flex flex-col leading-tight">
      <span className="text-xs font-semibold tabular-nums text-foreground">
        {format(now, "HH:mm:ss")}
      </span>
      <span className="text-xs text-muted-foreground">
        {format(now, "dd MMM yyyy, EEEE")}
      </span>
    </div>
  )
}
