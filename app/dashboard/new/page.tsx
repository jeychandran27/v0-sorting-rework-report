"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Loader2, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

interface DefectRow {
  defect_no: number
  defect_description: string
  severity: "critical" | "major" | "minor"
  remarks: string
}

export default function NewReportPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  // Header fields
  const [reportType, setReportType] = useState<"internal" | "external">("internal")
  const [inspectionType, setInspectionType] = useState<string>("IQC")
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0])
  const [supplierSubsidiaries, setSupplierSubsidiaries] = useState("")
  const [customer, setCustomer] = useState("")
  const [partName, setPartName] = useState("")
  const [partCode, setPartCode] = useState("")

  // QA/QC Finding
  const [lotSize, setLotSize] = useState("")
  const [samplingSize, setSamplingSize] = useState("")
  const [rejectQuantity, setRejectQuantity] = useState("")
  const [rejectPercentage, setRejectPercentage] = useState("")

  // Defects
  const [defects, setDefects] = useState<DefectRow[]>([
    { defect_no: 1, defect_description: "", severity: "minor", remarks: "" },
  ])

  // Sorting/Rework Items
  const [sortingItems, setSortingItems] = useState({
    appearance: false,
    function: false,
    packing: false,
    structure: false,
    others: false,
    othersText: "",
  })

  // QA/QC signatures
  const [reportedByQc, setReportedByQc] = useState("")

  function addDefect() {
    setDefects([
      ...defects,
      {
        defect_no: defects.length + 1,
        defect_description: "",
        severity: "minor",
        remarks: "",
      },
    ])
  }

  function removeDefect(index: number) {
    const updated = defects.filter((_, i) => i !== index).map((d, i) => ({ ...d, defect_no: i + 1 }))
    setDefects(updated)
  }

  function updateDefect(index: number, field: keyof DefectRow, value: string) {
    const updated = [...defects]
    updated[index] = { ...updated[index], [field]: value }
    setDefects(updated)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const payload = {
        report_type: reportType,
        inspection_type: inspectionType,
        report_date: reportDate,
        supplier_subsidiaries: supplierSubsidiaries || null,
        customer: customer || null,
        part_name: partName,
        part_code: partCode,
        lot_size: lotSize ? parseInt(lotSize) : null,
        sampling_size: samplingSize ? parseInt(samplingSize) : null,
        reject_quantity: rejectQuantity ? parseInt(rejectQuantity) : null,
        reject_percentage:
          samplingSize && Number(samplingSize) > 0
            ? `${((Number(rejectQuantity) / Number(samplingSize)) * 100).toFixed(2)}%`
            : null,
        sorting_item_appearance: sortingItems.appearance,
        sorting_item_function: sortingItems.function,
        sorting_item_packing: sortingItems.packing,
        sorting_item_structure: sortingItems.structure,
        sorting_item_others: sortingItems.others,
        sorting_item_others_text: sortingItems.othersText || null,
        reported_by_qc: reportedByQc || null,
        defects: defects.filter((d) => d.defect_description.trim() !== ""),
      }

      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || "Failed to create report")
      }

      const report = await res.json()

      // Send notification to Production
      await fetch("/api/send-notification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: report.id,
          reportNumber: report.report_number,
          action: "new_report",
          partName,
          partCode,
          customer,
        }),
      })

      toast.success(`Report ${report.report_number} created successfully`)
      router.push("/dashboard")
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create report")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-center gap-4">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Back to reports</span>
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">New Sorting / Rework Report</h1>
          <p className="text-sm text-muted-foreground">
            SEIKO DENKI (M) SDN. BHD. - QA/QC Section
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Report Header */}
        <Card>
          <CardHeader>
            <CardTitle>Report Header</CardTitle>
            <CardDescription>Basic report identification details</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="flex flex-col gap-2 flex-1">
                <Label>Report Type</Label>
                <RadioGroup
                  value={reportType}
                  onValueChange={(v) => setReportType(v as "internal" | "external")}
                  className="flex gap-4"
                >

                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="internal" id="internal" />
                    <Label htmlFor="internal" className="font-normal cursor-pointer">Internal</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="external" id="external" />
                    <Label htmlFor="external" className="font-normal cursor-pointer">External</Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="flex flex-col gap-2 flex-1">
                <Label>Inspection Type</Label>
                <Select value={inspectionType} onValueChange={setInspectionType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="IQC">IQC</SelectItem>
                    <SelectItem value="IPQC">IPQC</SelectItem>
                    <SelectItem value="DOC">OQC</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="reportDate">Date</Label>
                <Input
                  id="reportDate"
                  type="date"
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="supplier">Supplier / Subsidiaries</Label>
                <Input
                  id="supplier"
                  placeholder="e.g. Production"
                  value={supplierSubsidiaries}
                  onChange={(e) => setSupplierSubsidiaries(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="customer">Customer</Label>
                <Input
                  id="customer"
                  placeholder="e.g. Meiban"
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                />
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="partName">Part Name <span className="text-destructive">*</span></Label>
                <Input
                  id="partName"
                  placeholder="e.g. Harness - FAN MOTOR"
                  value={partName}
                  onChange={(e) => setPartName(e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="partCode">Part Number <span className="text-destructive">*</span></Label>
                <Input
                  id="partCode"
                  placeholder="e.g. 162809-01/08"
                  value={partCode}
                  onChange={(e) => setPartCode(e.target.value)}
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* QA/QC Finding */}
        <Card>
          <CardHeader>
            <CardTitle>QA / QC Finding</CardTitle>
            <CardDescription>Inspection results and reject data</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="lotSize">Lot Size</Label>
                <Input
                  id="lotSize"
                  type="number"
                  placeholder="e.g. 1500"
                  value={lotSize}
                  onChange={(e) => setLotSize(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="samplingSize">Sampling Size</Label>
                <Input
                  id="samplingSize"
                  type="number"
                  placeholder="e.g. 125"
                  value={samplingSize}
                  onChange={(e) => setSamplingSize(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="rejectQty">Reject Quantity</Label>
                <Input
                  id="rejectQty"
                  type="number"
                  placeholder="e.g. 2"
                  value={rejectQuantity}
                  onChange={(e) => setRejectQuantity(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="rejectPct">Reject Percentage</Label>
                <Input
                  id="rejectPct"
                  value={
                    samplingSize > 0
                      ? `${((Number(rejectQuantity) / Number(samplingSize)) * 100).toFixed(2)}%`
                      : ""
                  }
                  readOnly
                />
              </div>
            </div>

            <Separator />

            {/* Defect Table */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Defects Found</Label>
                <Button type="button" variant="outline" size="sm" onClick={addDefect}>
                  <Plus className="mr-1 h-3 w-3" />
                  Add Defect
                </Button>
              </div>
              <div className="overflow-auto rounded-md border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-3 py-2 text-left font-medium">No</th>
                      <th className="px-3 py-2 text-left font-medium">Defect</th>
                      <th className="px-3 py-2 text-left font-medium">Critical</th>
                      <th className="px-3 py-2 text-left font-medium">Major</th>
                      <th className="px-3 py-2 text-left font-medium">Minor</th>
                      <th className="px-3 py-2 text-left font-medium">Remarks</th>
                      <th className="px-3 py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {defects.map((defect, idx) => (
                      <tr key={idx} className="border-b last:border-0">
                        <td className="px-3 py-2 text-muted-foreground">{defect.defect_no}</td>
                        <td className="px-3 py-2">
                          <Input
                            placeholder="e.g. Missing taping"
                            value={defect.defect_description}
                            onChange={(e) => updateDefect(idx, "defect_description", e.target.value)}
                            className="h-8 min-w-[160px]"
                          />
                        </td>
                        <td className="px-3 py-2 text-center">
                          <RadioGroup
                            value={defect.severity}
                            onValueChange={(v) => updateDefect(idx, "severity", v)}
                          >
                            <RadioGroupItem value="critical" className="mx-auto" />
                          </RadioGroup>
                        </td>
                        <td className="px-3 py-2 text-center">
                          <RadioGroup
                            value={defect.severity}
                            onValueChange={(v) => updateDefect(idx, "severity", v)}
                          >
                            <RadioGroupItem value="major" className="mx-auto" />
                          </RadioGroup>
                        </td>
                        <td className="px-3 py-2 text-center">
                          <RadioGroup
                            value={defect.severity}
                            onValueChange={(v) => updateDefect(idx, "severity", v)}
                          >
                            <RadioGroupItem value="minor" className="mx-auto" />
                          </RadioGroup>
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            placeholder="Remarks"
                            value={defect.remarks}
                            onChange={(e) => updateDefect(idx, "remarks", e.target.value)}
                            className="h-8 min-w-[120px]"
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
                              <span className="sr-only">Remove defect</span>
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sorting / Rework Item */}
        <Card>
          <CardHeader>
            <CardTitle>Sorting / Rework Item</CardTitle>
            <CardDescription>Select the type of sorting or rework required</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {[
                { key: "appearance", label: "Appearance" },
                { key: "function", label: "Function" },
                { key: "packing", label: "Packing" },
                { key: "structure", label: "Structure" },
                { key: "others", label: "Others" },
              ].map((item) => (
                <div key={item.key} className="flex items-center gap-2">
                  <Checkbox
                    id={`sorting-${item.key}`}
                    checked={sortingItems[item.key as keyof typeof sortingItems] as boolean}
                    onCheckedChange={(checked) =>
                      setSortingItems((prev) => ({ ...prev, [item.key]: checked }))
                    }
                  />
                  <Label htmlFor={`sorting-${item.key}`} className="font-normal cursor-pointer">
                    {item.label}
                  </Label>
                </div>
              ))}
            </div>
            {sortingItems.others && (
              <Input
                placeholder="Specify other item..."
                value={sortingItems.othersText}
                onChange={(e) =>
                  setSortingItems((prev) => ({ ...prev, othersText: e.target.value }))
                }
              />
            )}
          </CardContent>
        </Card>

        {/* QA/QC Signatures */}
        <Card>
          <CardHeader>
            <CardTitle>QA / QC Sign-off</CardTitle>
            <CardDescription>Report by and approval by QA/QC</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="reportedByQc">Report by (QA/QC)</Label>
                <Input
                  id="reportedByQc"
                  placeholder="Name"
                  value={reportedByQc}
                  onChange={(e) => setReportedByQc(e.target.value)}
                />
              </div>

            </div>
          </CardContent>
        </Card>

        {/* Note */}
        <div className="rounded-md border-l-4 border-warning bg-warning/10 p-4 text-sm text-warning-foreground">
          <strong>Note:</strong> Actionee must complete the sorting / rework data before QA / QC start re-inspection.
          An email notification will be sent to the Production department upon submission.
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3">
          <Link href="/dashboard">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Report"
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
