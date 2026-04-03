"use client"
import { createClient } from "@/lib/supabase/client"
import { useState, useEffect, useRef } from "react"
import useSWR from "swr"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  FilePlus,
  Search,
  ArrowUpDown,
  Loader2,
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Trash2,
} from "lucide-react"
import { type Report, STATUS_LABELS, STATUS_COLORS } from "@/lib/types"
import { format } from "date-fns"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function DashboardPage() {
  const lastReportCount = useRef<number>(0)
  async function handleDelete(id: string) {
    console.log("[v0] handleDelete called with id:", id);
    const confirmDelete = window.confirm("Are you sure you want to delete this report?");
    if (!confirmDelete) {
      console.log("[v0] User cancelled delete");
      return;
    }

    try {
      console.log("[v0] Sending DELETE request to /api/reports/" + id);
      const res = await fetch(`/api/reports/${id}`, {
        method: "DELETE",
      });

      console.log("[v0] DELETE response status:", res.status);
      const data = await res.json();
      console.log("[v0] DELETE response data:", data);

      if (!res.ok) throw new Error(data.error || "Delete failed");

      console.log("[v0] Delete successful, refreshing list");
      mutate(); // refresh list
    } catch (err) {
      console.error("[v0] Delete error:", err);
      alert("Failed to delete report");
    }
  }

  const [statusFilter, setStatusFilter] = useState("all")
  const [search, setSearch] = useState("")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  const searchParams = new URLSearchParams()
  if (statusFilter !== "all") searchParams.set("status", statusFilter)
  if (search) searchParams.set("search", search)
  searchParams.set("sort", sortOrder)

  const { data: reports, isLoading, mutate } = useSWR<Report[]>(
    `/api/reports?${searchParams.toString()}`,
    fetcher,
  )
  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel("reports-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "reports",
        },
        (payload) => {
          const report = payload.new

          // Desktop notification
          if (Notification.permission === "granted") {
            new Notification("New Sorting Report", {
              body: `${report.report_number} - ${report.part_name}`,
              icon: "/favicon.ico",
            })
          }


          // refresh dashboard list
          mutate()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])
  useEffect(() => {
    Notification.requestPermission().then(() => {
      new Notification("Notification system ready")
    })
  }, [])
  const lastReportId = useRef<string | null>(null)

  useEffect(() => {
    if (!reports || reports.length === 0) return

    const newest = reports[0]

    if (!lastReportId.current) {
      lastReportId.current = newest.id
      return
    }

    if (newest.id !== lastReportId.current) {
      // DESKTOP NOTIFICATION
      {
        new Notification("New Sorting Report", {
          body: `${newest.report_number} - ${newest.part_name}`,
          icon: "/favicon.ico",
        })
      }

      lastReportId.current = newest.id
    }
  }, [reports])
  const stats = {
    total: reports?.length || 0,
    pending: reports?.filter((r) => r.status === "pending_production").length || 0,
    inProgress:
      reports?.filter((r) => r.status === "in_progress" || r.status === "pending_reinspection")
        .length || 0,
    completed: reports?.filter((r) => r.status === "completed").length || 0,
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-balance">
          Sorting / Rework Reports
        </h1>
        <p className="text-sm text-muted-foreground">
          SEIKO DENKI (M) SDN. BHD. - QA/QC Report Management
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Reports
            </CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending Action
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning-foreground">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              In Progress
            </CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{stats.inProgress}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{stats.completed}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by report no., part name, customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending_production">Pending Production</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="pending_reinspection">Pending Re-inspection</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
          title={`Sort ${sortOrder === "asc" ? "descending" : "ascending"}`}
        >
          <ArrowUpDown className="h-4 w-4" />
          <span className="sr-only">Toggle sort order</span>
        </Button>
        <Link href="/dashboard/new">
          <Button>
            <FilePlus className="mr-2 h-4 w-4" />
            New Report
          </Button>
        </Link>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : !reports || reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-muted-foreground">
              <ClipboardList className="h-10 w-10" />
              <p className="text-sm">No reports found</p>
              <Link href="/dashboard/new">
                <Button variant="outline" size="sm">
                  Create New Report
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="whitespace-nowrap">Reference Number</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Part Name</TableHead>
                    <TableHead>Part Code</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell className="whitespace-nowrap font-mono text-sm font-medium">
                        {report.report_number}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm">
                        {format(new Date(report.report_date), "dd/MM/yyyy")}
                      </TableCell>
                      <TableCell className="text-sm">{report.part_name}</TableCell>
                      <TableCell className="font-mono text-sm">{report.part_code}</TableCell>
                      <TableCell className="text-sm">{report.customer || "-"}</TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`whitespace-nowrap text-xs ${STATUS_COLORS[report.status]}`}
                        >
                          {STATUS_LABELS[report.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Link href={`/dashboard/reports/${report.id}`}>
                            <Button variant="outline" size="sm">
                              View/Edit
                            </Button>
                          </Link>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(report.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete report</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div >
  )
}
