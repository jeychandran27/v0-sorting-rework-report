import { Resend } from "resend"
import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return null
  return new Resend(apiKey)
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { reportId, reportNumber, action, partName, partCode, customer } = body

    let toEmail: string
    let subject: string
    let htmlContent: string

    const oqcEmail = process.env.OQC_DEPARTMENT_EMAIL
    const productionEmail = process.env.PRODUCTION_DEPARTMENT_EMAIL
    const resend = getResendClient()

    if (!resend || !oqcEmail || !productionEmail) {
      return NextResponse.json({ 
        success: true, 
        message: "Email notification skipped - email configuration not complete" 
      })
    }

    switch (action) {
      case "new_report":
        toEmail = productionEmail
        subject = `[Action Required] New Sorting/Rework Report: ${reportNumber}`
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #2d4a8a; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; font-size: 18px;">SEIKO DENKI (M) SDN. BHD.</h1>
              <p style="margin: 4px 0 0; opacity: 0.9; font-size: 14px;">Sorting / Rework Report System</p>
            </div>
            <div style="background: white; padding: 24px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
              <h2 style="color: #2d4a8a; margin-top: 0;">New Report Requires Action</h2>
              <p>A new sorting/rework report has been created by QA/QC and requires Production department action.</p>
              <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
                <tr><td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold; background: #f9fafb;">Report No.</td><td style="padding: 8px; border: 1px solid #e5e7eb;">${reportNumber}</td></tr>
                <tr><td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold; background: #f9fafb;">Part Name</td><td style="padding: 8px; border: 1px solid #e5e7eb;">${partName}</td></tr>
                <tr><td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold; background: #f9fafb;">Part Code</td><td style="padding: 8px; border: 1px solid #e5e7eb;">${partCode}</td></tr>
                <tr><td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold; background: #f9fafb;">Customer</td><td style="padding: 8px; border: 1px solid #e5e7eb;">${customer || "N/A"}</td></tr>
              </table>
              <p style="color: #666; font-size: 13px;">Please log in to the system to complete the sorting/rework data section.</p>
              <p style="margin-top: 16px; padding: 12px; background: #fff7ed; border-left: 4px solid #f59e0b; font-size: 13px;">
                <strong>Note:</strong> Actionee must complete the sorting / rework data before QA / QC start re-inspection.
              </p>
            </div>
          </div>
        `
        break

      case "production_completed":
        toEmail = oqcEmail
        subject = `[Re-inspection Required] Report ${reportNumber} - Production Completed`
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #2d4a8a; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; font-size: 18px;">SEIKO DENKI (M) SDN. BHD.</h1>
              <p style="margin: 4px 0 0; opacity: 0.9; font-size: 14px;">Sorting / Rework Report System</p>
            </div>
            <div style="background: white; padding: 24px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
              <h2 style="color: #2d4a8a; margin-top: 0;">Sorting/Rework Completed - Re-inspection Required</h2>
              <p>Production department has completed the sorting/rework for the following report.</p>
              <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
                <tr><td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold; background: #f9fafb;">Report No.</td><td style="padding: 8px; border: 1px solid #e5e7eb;">${reportNumber}</td></tr>
                <tr><td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold; background: #f9fafb;">Part Name</td><td style="padding: 8px; border: 1px solid #e5e7eb;">${partName}</td></tr>
                <tr><td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold; background: #f9fafb;">Part Code</td><td style="padding: 8px; border: 1px solid #e5e7eb;">${partCode}</td></tr>
                <tr><td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold; background: #f9fafb;">Customer</td><td style="padding: 8px; border: 1px solid #e5e7eb;">${customer || "N/A"}</td></tr>
              </table>
              <p style="color: #666; font-size: 13px;">Please log in to the system to perform re-inspection and final verification.</p>
            </div>
          </div>
        `
        break

      case "reinspection_completed":
        toEmail = productionEmail
        subject = `[Completed] Report ${reportNumber} - Re-inspection Done`
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #2d4a8a; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; font-size: 18px;">SEIKO DENKI (M) SDN. BHD.</h1>
              <p style="margin: 4px 0 0; opacity: 0.9; font-size: 14px;">Sorting / Rework Report System</p>
            </div>
            <div style="background: white; padding: 24px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
              <h2 style="color: #16a34a; margin-top: 0;">Report Completed</h2>
              <p>QA/QC has completed the re-inspection for the following report. The report is now finalized.</p>
              <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
                <tr><td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold; background: #f9fafb;">Report No.</td><td style="padding: 8px; border: 1px solid #e5e7eb;">${reportNumber}</td></tr>
                <tr><td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold; background: #f9fafb;">Part Name</td><td style="padding: 8px; border: 1px solid #e5e7eb;">${partName}</td></tr>
                <tr><td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold; background: #f9fafb;">Part Code</td><td style="padding: 8px; border: 1px solid #e5e7eb;">${partCode}</td></tr>
              </table>
              <p style="color: #16a34a; font-weight: bold;">This report has been approved and finalized.</p>
            </div>
          </div>
        `
        break

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }

    const { error: emailError } = await resend.emails.send({
      from: "SEIKO DENKI QC <onboarding@resend.dev>",
      to: [toEmail],
      subject,
      html: htmlContent,
    })

    if (emailError) {
      console.error("[v0] Failed to send email:", emailError)
      // Log the failed attempt
      await supabase.from("email_notifications").insert({
        report_id: reportId,
        sent_to: toEmail,
        subject,
        status: "failed",
      })
      return NextResponse.json({ error: "Failed to send email" }, { status: 500 })
    }

    // Log the successful send
    await supabase.from("email_notifications").insert({
      report_id: reportId,
      sent_to: toEmail,
      subject,
      status: "sent",
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Email notification error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
