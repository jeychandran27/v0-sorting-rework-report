import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

// Route params type for Next.js 16 async params
type RouteParams = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: RouteParams) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  const { data, error } = await supabase
    .from("reports")
    .select("*, report_defects(*), sorting_defects(*)")
    .eq("id", id)
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 })
  }

  return NextResponse.json(data)
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  if (!id) {
    return NextResponse.json({ error: "Missing report ID" }, { status: 400 })
  }

  const { error } = await supabase.from("reports").delete().eq("id", id)

  if (error) {
    console.error("[v0] Delete error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const body = await request.json()
  const { sorting_defects: sortingDefectsData, ...reportData } = body

  const { data, error } = await supabase
    .from("reports")
    .update(reportData)
    .eq("id", id)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (sortingDefectsData && sortingDefectsData.length > 0) {
    await supabase.from("sorting_defects").delete().eq("report_id", id)

    const defectsWithReportId = sortingDefectsData.map(
      (d: { defect_no: number; defect_description: string; quantity: number }) => ({
        ...d,
        report_id: id,
      })
    )

    await supabase.from("sorting_defects").insert(defectsWithReportId)
  }

  const { data: fullReport } = await supabase
    .from("reports")
    .select("*, report_defects(*), sorting_defects(*)")
    .eq("id", id)
    .single()

  return NextResponse.json(fullReport)
}
