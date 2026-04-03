"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react"
import { toast } from "sonner"
import type { Report } from "@/lib/types"
import { type KeyedMutator } from "swr"

interface SortingReworkDataProps {
  report: Report
  mutate: KeyedMutator<Report>
}

interface SortingDefectRow {
  defect_no: number
  defect_description: string
  quantity: number
}

export function SortingReworkData({ report, mutate }: SortingReworkDataProps) {
  const canEdit = report.status === "in_progress" || report.status === "pending_production"
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  // Form state
  const [sortingDate, setSortingDate] = useState(report.sorting_date || "")
  const [sortingLotSize, setSortingLotSize] = useState(report.sorting_lot_size?.toString() || "")
  const [sortingRejectQty, setSortingRejectQty] = useState(
    report.sorting_reject_quantity?.toString() || ""
  )
  const [sortingRejectPct, setSortingRejectPct] = useState(report.sorting_reject_percentage || "")
  const [timeTaken, setTimeTaken] = useState(report.sorting_time_taken || "")
  const [manpowerUsed, setManpowerUsed] = useState(report.sorting_manpower_used || "")
  const [sortingOrRework, setSortingOrRework] = useState(report.sorting_or_rework || "sorting")
  const [supervisedBy, setSupervisedBy] = useState(report.sorting_supervised_by || "")
  const [remarks, setRemarks] = useState(report.sorting_remarks || "")

  const [defects, setDefects] = useState<SortingDefectRow[]>(
    report.sorting_defects && report.sorting_defects.length > 0
      ? report.sorting_defects.map((d) => ({
        defect_no: d.defect_no,
        defect_description: d.defect_description,
        quantity: d.quantity,
      }))
      : [{ defect_no: 1, defect_description: "", quantity: 0 }]
  )

  function addDefect() {
    setDefects([
      ...defects,
      { defect_no: defects.length + 1, defect_description: "", quantity: 0 },
    ])
  }

  function removeDefect(index: number) {
    setDefects(defects.filter((_, i) => i !== index).map((d, i) => ({ ...d, defect_no: i + 1 })))
  }

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch(`/api/reports/${report.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sorting_date: sortingDate || null,
          sorting_lot_size: sortingLotSize ? parseInt(sortingLotSize) : null,
          sorting_reject_quantity: sortingRejectQty ? parseInt(sortingRejectQty) : null,
          sorting_reject_percentage: sortingRejectPct || null,
          sorting_time_taken: timeTaken || null,
          sorting_manpower_used: manpowerUsed || null,
          sorting_or_rework: sortingOrRework,
          sorting_supervised_by: supervisedBy || null,
          sorting_remarks: remarks || null,
          sorting_defects: defects.filter((d) => d.defect_description.trim() !== ""),
        }),
      })

      if (!res.ok) throw new Error("Failed to save")

      await mutate()
      setEditing(false)
      toast.success("Sorting/rework data saved")
    } catch {
      toast.error("Failed to save sorting data")
    } finally {
      setSaving(false)
    }
  }

  // Read-only view
  if (!editing) {
    const hasData = report.sorting_date || report.sorting_lot_size

    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Sorting / Rework Data</CardTitle>
            <CardDescription>Filled by Production department</CardDescription>
          </div>
          {canEdit && (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
              <Pencil className="mr-1 h-3 w-3" />
              {hasData ? "Edit" : "Fill In"}
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {!hasData ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              No sorting/rework data yet. Production department needs to fill this in.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <DataItem label="Date" value={sortingDate} />
                <DataItem label="Lot Size" value={report.sorting_lot_size?.toString()} />
                <DataItem label="Reject Quantity" value={report.sorting_reject_quantity?.toString()} />
                <DataItem
                  label="Reject Percentage"
                  value={
                    report.sampling_size && report.reject_quantity
                      ? `${(
                        (Number(report.reject_quantity) /
                          Number(report.sampling_size)) *
                        100
                      ).toFixed(2)}%`
                      : "-"
                  }
                />
                <DataItem label="Time Taken" value={report.sorting_time_taken} />
                <DataItem label="Manpower Used" value={report.sorting_manpower_used} />
                <DataItem
                  label="Type"
                  value={report.sorting_or_rework === "sorting" ? "Sorting" : "Rework"}
                />
                <DataItem label="Supervised by" value={report.sorting_supervised_by} />
                <DataItem label="Remarks" value={report.sorting_remarks} />
              </div>

              {report.sorting_defects && report.sorting_defects.length > 0 && (
                <div className="overflow-auto rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">No</TableHead>
                        <TableHead>Defect</TableHead>
                        <TableHead className="w-24">Quantity</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.sorting_defects.map((d) => (
                        <TableRow key={d.id}>
                          <TableCell>{d.defect_no}</TableCell>
                          <TableCell>{d.defect_description}</TableCell>
                          <TableCell className="font-mono font-medium">{d.quantity}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  // Edit mode
  return (
    <Card className="border-primary/30">
      <CardHeader>
        <CardTitle>Sorting / Rework Data</CardTitle>
        <CardDescription>Fill in the sorting/rework results</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col gap-2">
            <Label>Date</Label>
            <Input
              type="date"
              value={sortingDate}
              onChange={(e) => setSortingDate(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Lot Size</Label>
            <Input
              type="number"
              placeholder="e.g. 1500"
              value={sortingLotSize}
              onChange={(e) => setSortingLotSize(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Reject Quantity</Label>
            <Input
              type="number"
              placeholder="e.g. 3"
              value={sortingRejectQty}
              onChange={(e) => setSortingRejectQty(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="rejectPct">Reject Percentage</Label>
            <Input
              id="rejectPct"
              value={
                report.sampling_size && Number(report.sampling_size) > 0
                  ? `${((Number(sortingRejectQty) / Number(report.sampling_size)) * 100).toFixed(2)}%`
                  : ""
              }
              readOnly
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Time Taken</Label>
            <Input
              placeholder="e.g. 2 Jam"
              value={timeTaken}
              onChange={(e) => setTimeTaken(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Manpower Used</Label>
            <Input
              placeholder="e.g. Operator"
              value={manpowerUsed}
              onChange={(e) => setManpowerUsed(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Sorting or Rework</Label>
          <RadioGroup
            value={sortingOrRework}
            onValueChange={setSortingOrRework}
            className="flex gap-4"
          >
            <div className="flex items-center gap-2">
              <RadioGroupItem value="sorting" id="edit-sorting" />
              <Label htmlFor="edit-sorting" className="font-normal cursor-pointer">Sorting</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="rework" id="edit-rework" />
              <Label htmlFor="edit-rework" className="font-normal cursor-pointer">Rework</Label>
            </div>
          </RadioGroup>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>Supervised by</Label>
            <Input
              placeholder="e.g. Kak Wana"
              value={supervisedBy}
              onChange={(e) => setSupervisedBy(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Remarks</Label>
            <Input
              placeholder="Remarks"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>
        </div>

        {/* Sorting defects table */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Label className="text-base font-semibold">Defects Found During Sorting</Label>
            <Button type="button" variant="outline" size="sm" onClick={addDefect}>
              <Plus className="mr-1 h-3 w-3" />
              Add
            </Button>
          </div>
          <div className="overflow-auto rounded-md border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-3 py-2 text-left font-medium w-12">No</th>
                  <th className="px-3 py-2 text-left font-medium">Defect</th>
                  <th className="px-3 py-2 text-left font-medium w-24">Quantity</th>
                  <th className="px-3 py-2 w-10" />
                </tr>
              </thead>
              <tbody>
                {defects.map((defect, idx) => (
                  <tr key={idx} className="border-b last:border-0">
                    <td className="px-3 py-2 text-muted-foreground">{defect.defect_no}</td>
                    <td className="px-3 py-2">
                      <Input
                        placeholder="e.g. Missing Taping"
                        value={defect.defect_description}
                        onChange={(e) => {
                          const updated = [...defects]
                          updated[idx] = { ...updated[idx], defect_description: e.target.value }
                          setDefects(updated)
                        }}
                        className="h-8"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        type="number"
                        value={defect.quantity}
                        onChange={(e) => {
                          const updated = [...defects]
                          updated[idx] = { ...updated[idx], quantity: parseInt(e.target.value) || 0 }
                          setDefects(updated)
                        }}
                        className="h-8"
                      />
                    </td>
                    <td className="px-3 py-2">
                      {defects.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => removeDefect(idx)}
                        >
                          <Trash2 className="h-3 w-3" />
                          <span className="sr-only">Remove</span>
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setEditing(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Data
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function DataItem({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value || "-"}</span>
    </div>
  )
}
