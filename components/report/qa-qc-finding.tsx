import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Report } from "@/lib/types"

interface QaQcFindingProps {
  report: Report
}

export function QaQcFinding({ report }: QaQcFindingProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>QA / QC Finding</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatBox label="Lot Size" value={report.lot_size?.toString()} />
          <StatBox label="Sampling Size" value={report.sampling_size?.toString()} />
          <StatBox label="Reject Quantity" value={report.reject_quantity?.toString()} alert />
          <StatBox label="Reject Percentage" value={report.reject_percentage} />
        </div>

        {report.report_defects && report.report_defects.length > 0 && (
          <div className="overflow-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">No</TableHead>
                  <TableHead>Defect</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Remarks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.report_defects.map((defect) => (
                  <TableRow key={defect.id}>
                    <TableCell className="text-muted-foreground">{defect.defect_no}</TableCell>
                    <TableCell className="font-medium">{defect.defect_description}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          defect.severity === "critical"
                            ? "border-destructive/50 bg-destructive/10 text-destructive"
                            : defect.severity === "major"
                            ? "border-warning/50 bg-warning/10 text-warning-foreground"
                            : "border-border"
                        }
                      >
                        {defect.severity}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {defect.remarks || "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function StatBox({
  label,
  value,
  alert,
}: {
  label: string
  value: string | null | undefined
  alert?: boolean
}) {
  return (
    <div className="flex flex-col gap-1 rounded-md border bg-muted/30 p-3">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span
        className={`text-lg font-bold ${
          alert && value && parseInt(value) > 0 ? "text-destructive" : ""
        }`}
      >
        {value || "-"}
      </span>
    </div>
  )
}
