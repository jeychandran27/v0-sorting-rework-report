"use client"

import { use } from "react"
import useSWR from "swr"
import { Loader2, ArrowLeft, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ReportHeader } from "@/components/report/report-header"
import { QaQcFinding } from "@/components/report/qa-qc-finding"
import { SortingReworkItem } from "@/components/report/sorting-rework-item"
import { SortingReworkData } from "@/components/report/sorting-rework-data"
import { ProcessFlow } from "@/components/report/process-flow"
import { ReportSignatures } from "@/components/report/report-signatures"
import { ReportStatusBar } from "@/components/report/report-status-bar"
import { ReportPDF } from "@/components/report/report-pdf"
import type { Report } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const { data: report, isLoading, mutate } = useSWR<Report>(
    `/api/reports/${id}`,
    fetcher
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!report || !report.id) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <p className="text-muted-foreground">Report not found</p>
        <Link href="/dashboard">
          <Button variant="outline">Back to Dashboard</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="no-print mb-6 flex items-center gap-4">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Back</span>
          </Button>
        </Link>

        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight font-mono">
            {report.report_number}
          </h1>
          <p className="text-sm text-muted-foreground">
            Sorting / Rework Report
          </p>
        </div>

        <Button onClick={() => window.print()} className="print:hidden gap-2">
          <Printer className="h-4 w-4" />
          Print PDF
        </Button>
      </div>

      <div className="flex flex-col gap-6 no-print">
        <ReportStatusBar report={report} mutate={mutate} />
        <ReportHeader report={report} />
        <QaQcFinding report={report} />
        <SortingReworkItem report={report} />
        <SortingReworkData report={report} mutate={mutate} />
        <ProcessFlow report={report} mutate={mutate} />
        <ReportSignatures report={report} mutate={mutate} />
      </div>
      <div className="print-only">
        <ReportPDF report={report} />
      </div>
    </div>
  )
}
