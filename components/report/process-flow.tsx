"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Pencil, Save } from "lucide-react"
import { toast } from "sonner"
import type { Report } from "@/lib/types"
import { type KeyedMutator } from "swr"
const DEFAULT_PROCESS_FLOW = [
  "Check reject sample",
  "Take allocated items for sorting",
  "Open packaging and recheck each item one by one",
  "Replace defective item if any reject is found",
  "Tie and repack the items after inspection",
]
interface ProcessFlowProps {
  report: Report
  mutate: KeyedMutator<Report>
}

export function ProcessFlow({ report, mutate }: ProcessFlowProps) {
  const canEdit = report.status === "in_progress" || report.status === "pending_production"
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [steps, setSteps] = useState(
    report.process_flow_steps?.join("\n") || ""
  )

  async function handleSave() {
    setSaving(true)
    try {
      const stepsArray =
        steps && steps.trim().length > 0
          ? steps
            .split("\n")
            .map((s) => s.trim())
            .filter((s) => s.length > 0)
          : DEFAULT_PROCESS_FLOW

      const res = await fetch(`/api/reports/${report.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ process_flow_steps: stepsArray }),
      })

      if (!res.ok) throw new Error("Failed to save")

      await mutate()
      setEditing(false)
      toast.success("Process flow saved")
    } catch {
      toast.error("Failed to save process flow")
    } finally {
      setSaving(false)
    }
  }

  if (!editing) {
    const hasSteps = report.process_flow_steps && report.process_flow_steps.length > 0

    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Sorting / Rework Process Flow</CardTitle>
            <CardDescription>Step-by-step process for sorting or rework</CardDescription>
          </div>
          {canEdit && (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
              <Pencil className="mr-1 h-3 w-3" />
              {hasSteps ? "Edit" : "Add Steps"}
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {!hasSteps ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              No process flow steps added yet.
            </p>
          ) : (
            <ol className="flex flex-col gap-2">
              {report.process_flow_steps!.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-md border bg-muted/30 px-4 py-3"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {idx + 1}
                  </span>
                  <span className="text-sm leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-primary/30">
      <CardHeader>
        <CardTitle>Sorting / Rework Process Flow</CardTitle>
        <CardDescription>Enter each step on a new line</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Textarea
          rows={8}
          value={steps || DEFAULT_PROCESS_FLOW.join("\n")}
          onChange={(e) => setSteps(e.target.value)}
        />
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setEditing(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Steps
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
