import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Report } from "@/lib/types"
import { format } from "date-fns"

interface ReportHeaderProps {
  report: Report
}

export function ReportHeader({ report }: ReportHeaderProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          Report Header
          <Badge variant="outline" className="font-normal">
            {report.report_type === "internal" ? "Internal" : "External"}
          </Badge>
          <Badge variant="secondary" className="font-normal">
            {report.inspection_type}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-y-3 gap-x-8 sm:grid-cols-2">
          <InfoRow label="Date" value={format(new Date(report.report_date), "dd/MM/yyyy")} />
          <InfoRow label="Supplier / Subsidiaries" value={report.supplier_subsidiaries} />
          <InfoRow label="Customer" value={report.customer} />
          <InfoRow label="Part Name" value={report.part_name} highlight />
          <InfoRow label="Part Code" value={report.part_code} mono />
        </div>
      </CardContent>
    </Card>
  )
}

function InfoRow({
  label,
  value,
  highlight,
  mono,
}: {
  label: string
  value: string | null | undefined
  highlight?: boolean
  mono?: boolean
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span
        className={`text-sm ${highlight ? "font-semibold" : ""} ${mono ? "font-mono" : ""} ${!value ? "text-muted-foreground" : ""
          }`}
      >
        {value || "-"}
      </span>
    </div>
  )
}
