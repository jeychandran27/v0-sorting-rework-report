"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, CheckCircle2, ArrowRight } from "lucide-react"
import { toast } from "sonner"
import { type Report, STATUS_LABELS, STATUS_COLORS } from "@/lib/types"
import { type KeyedMutator } from "swr"

interface ReportStatusBarProps {
  report: Report
  mutate: KeyedMutator<Report>
}

export function ReportStatusBar({ report, mutate }: ReportStatusBarProps) {
  const [loading, setLoading] = useState(false)

  const steps = [
    { key: "pending_production", label: "QA Created" },
    { key: "in_progress", label: "Production Working" },
    { key: "pending_reinspection", label: "Pending Re-inspection" },
    { key: "completed", label: "Completed" },
  ]

  const currentIdx = steps.findIndex((s) => s.key === report.status)

  async function handleStatusUpdate(newStatus: string, action: string) {
    setLoading(true)
    try {
      const res = await fetch(`/api/reports/${report.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!res.ok) throw new Error("Failed to update status")

      // Send notification
      await fetch("/api/send-notification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: report.id,
          reportNumber: report.report_number,
          action,
          partName: report.part_name,
          partCode: report.part_code,
          customer: report.customer,
        }),
      })

      await mutate()
      toast.success("Status updated and notification sent")
    } catch {
      toast.error("Failed to update status")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 pt-6">
        {/* Status progress */}
        <div className="flex items-center gap-2 overflow-auto pb-2">
          {steps.map((step, idx) => (
            <div key={step.key} className="flex items-center gap-2">
              <div
                className={`flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${idx <= currentIdx
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                  }`}
              >
                {idx < currentIdx ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full border text-[10px]">
                    {idx + 1}
                  </span>
                )}
                {step.label}
              </div>
              {idx < steps.length - 1 && (
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              )}
            </div>
          ))}
        </div>

        {/* Current status and actions */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted-foreground">Current Status:</span>
          <Badge variant="outline" className={`${STATUS_COLORS[report.status]}`}>
            {STATUS_LABELS[report.status]}
          </Badge>

          <div className="flex-1" />

          {report.status === "pending_production" && (
            <Button
              size="sm"
              onClick={() => handleStatusUpdate("in_progress", "new_report")}
              disabled={loading}
            >
              {loading ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : null}
              Start Sorting/Rework
            </Button>
          )}

          {report.status === "in_progress" && (
            <Button
              size="sm"
              onClick={() => handleStatusUpdate("pending_reinspection", "production_completed")}
              disabled={loading}
            >
              {loading ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : null}
              Submit for Re-inspection
            </Button>
          )}

          {report.status === "pending_reinspection" && (
            <Button
              size="sm"
              onClick={() => handleStatusUpdate("completed", "reinspection_completed")}
              disabled={loading}
            >
              {loading ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : null}
              Approve & Complete
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
