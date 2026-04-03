import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, Circle } from "lucide-react"
import type { Report } from "@/lib/types"

interface SortingReworkItemProps {
  report: Report
}

export function SortingReworkItem({ report }: SortingReworkItemProps) {
  const items = [
    { label: "Appearance", checked: report.sorting_item_appearance },
    { label: "Function", checked: report.sorting_item_function },
    { label: "Packing", checked: report.sorting_item_packing },
    { label: "Structure", checked: report.sorting_item_structure },
    {
      label: report.sorting_item_others_text
        ? `Others: ${report.sorting_item_others_text}`
        : "Others",
      checked: report.sorting_item_others,
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sorting / Rework Item</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-3">
          {items.map((item) => (
            <div
              key={item.label}
              className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${item.checked
                  ? "border-primary/30 bg-primary/5 text-foreground"
                  : "border-border text-muted-foreground"
                }`}
            >
              {item.checked ? (
                <CheckCircle2 className="h-4 w-4 text-primary" />
              ) : (
                <Circle className="h-4 w-4" />
              )}
              {item.label}
            </div>
          ))}
        </div>

        {/* QA/QC sign-off */}
        <div className="mt-4 grid grid-cols-1 gap-4 border-t pt-4 sm:grid-cols-2">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-muted-foreground">Report by (QA/QC)</span>
            <span className="text-sm font-medium">{report.reported_by_qc || "-"}</span>
          </div>

        </div>
      </CardContent>
    </Card>
  )
}
