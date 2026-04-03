"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Pencil, Save } from "lucide-react"
import { toast } from "sonner"
import type { Report } from "@/lib/types"
import { type KeyedMutator } from "swr"

interface ReportSignaturesProps {
  report: Report
  mutate: KeyedMutator<Report>
}

export function ReportSignatures({ report, mutate }: ReportSignaturesProps) {
  const canEdit =
    report.status === "in_progress" ||
    report.status === "pending_reinspection" ||
    report.status === "pending_production"
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  const [reportedByActionee, setReportedByActionee] = useState(
    report.reported_by_actionee || ""
  )
  const [verifiedByQc, setVerifiedByQc] = useState(report.verified_by_qc || "")
  const [finalApprovedByQc, setFinalApprovedByQc] = useState(
    report.final_approved_by_qc || ""
  )

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch(`/api/reports/${report.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reported_by_actionee: reportedByActionee || null,
          verified_by_qc: verifiedByQc || null,
          final_approved_by_qc: finalApprovedByQc || null,
        }),
      })

      if (!res.ok) throw new Error("Failed to save")

      await mutate()
      setEditing(false)
      toast.success("Signatures saved")
    } catch {
      toast.error("Failed to save signatures")
    } finally {
      setSaving(false)
    }
  }

  if (!editing) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Final Signatures</CardTitle>
          {canEdit && (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
              <Pencil className="mr-1 h-3 w-3" />
              Edit
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <SignatureBox
              label="Reported by (Actionee)"
              name={report.reported_by_actionee}
            />
            <SignatureBox
              label="Verified by (QA/QC)"
              name={report.verified_by_qc}
            />
            <SignatureBox
              label="Approved by (QA/QC)"
              name={report.final_approved_by_qc}
            />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-primary/30">
      <CardHeader>
        <CardTitle>Final Signatures</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-2">
            <Label>Reported by (Actionee)</Label>
            <Input
              placeholder="Name"
              value={reportedByActionee}
              onChange={(e) => setReportedByActionee(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Verified by (QA/QC)</Label>
            <Input
              placeholder="Name"
              value={verifiedByQc}
              onChange={(e) => setVerifiedByQc(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Approved by (QA/QC)</Label>
            <Input
              placeholder="Name"
              value={finalApprovedByQc}
              onChange={(e) => setFinalApprovedByQc(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setEditing(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function SignatureBox({
  label,
  name,
}: {
  label: string
  name: string | null | undefined
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-md border p-4">
      <div className="h-12 w-full rounded border-b-2 border-dashed border-muted-foreground/30" />
      <span className="text-sm font-medium">{name || "-"}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}
