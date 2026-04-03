export type ReportStatus =
  | "pending_production"
  | "in_progress"
  | "pending_reinspection"
  | "completed"
  | "rejected"

export type InspectionType = "IQC" | "IPQC" | "DOC"
export type ReportType = "internal" | "external"
export type DefectSeverity = "critical" | "major" | "minor"

export interface Report {
  id: string
  report_number: string
  report_type: ReportType
  inspection_type: InspectionType
  report_date: string
  car_bd_ref_no: string | null
  prd_date_shift: string | null
  supplier_subsidiaries: string | null
  customer: string | null
  part_name: string
  part_code: string

  // QA/QC Finding
  lot_size: number | null
  sampling_size: number | null
  reject_quantity: number | null
  reject_percentage: string | null

  // Sorting / Rework Item
  sorting_item_appearance: boolean
  sorting_item_function: boolean
  sorting_item_packing: boolean
  sorting_item_structure: boolean
  sorting_item_others: boolean
  sorting_item_others_text: string | null

  // QA/QC signatures
  reported_by_qc: string | null
  approved_by_qc: string | null

  // Sorting / Rework Data
  sorting_date: string | null
  sorting_lot_size: number | null
  sorting_reject_quantity: number | null
  sorting_reject_percentage: string | null
  sorting_time_taken: string | null
  sorting_manpower_used: string | null
  sorting_or_rework: "sorting" | "rework" | null
  sorting_supervised_by: string | null
  sorting_remarks: string | null

  // Process Flow
  process_flow_steps: string[] | null

  // Final signatures
  reported_by_actionee: string | null
  verified_by_qc: string | null
  final_approved_by_qc: string | null

  // Workflow
  status: ReportStatus
  created_by: string | null
  created_at: string
  updated_at: string

  // Related
  report_defects?: ReportDefect[]
  sorting_defects?: SortingDefect[]
}

export interface ReportDefect {
  id: string
  report_id: string
  defect_no: number
  defect_description: string
  severity: DefectSeverity
  remarks: string | null
  created_at: string
}

export interface SortingDefect {
  id: string
  report_id: string
  defect_no: number
  defect_description: string
  quantity: number
  created_at: string
}

export interface EmailNotification {
  id: string
  report_id: string
  sent_to: string
  subject: string
  status: string
  sent_at: string
}

export const STATUS_LABELS: Record<ReportStatus, string> = {
  pending_production: "Pending Production",
  in_progress: "In Progress",
  pending_reinspection: "Pending Re-inspection",
  completed: "Completed",
  rejected: "Rejected",
}

export const STATUS_COLORS: Record<ReportStatus, string> = {
  pending_production: "bg-warning/15 text-warning-foreground border-warning/30",
  in_progress: "bg-primary/10 text-primary border-primary/30",
  pending_reinspection: "bg-chart-5/10 text-foreground border-chart-5/30",
  completed: "bg-success/15 text-success border-success/30",
  rejected: "bg-destructive/10 text-destructive border-destructive/30",
}
