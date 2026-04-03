"use client"

import type { Report } from "@/lib/types"

export function ReportPDF({ report }: { report: Report }) {
  return (
    <div className="mx-auto w-[210mm]  bg-white p-6 text-sm text-black">

      {/* Header */}
      <div className="border border-black p-4 text-center bg-gray-300 font-semibold tracking-wide">
        <h1 className="text-lg font-bold">SEIKO DENKI (M) SDN. BHD.</h1>
        <h2 className="text-base font-semibold">SORTING / REWORK REPORT</h2>
      </div>

      {/* Report Info */}
      <div className="grid grid-cols-2 border-l border-r border-b border-black">
        <div className="border-r border-black p-2">
          <strong>Reference number:</strong> {report.report_number}
        </div>
        <div className="p-2border-t border-r border-black p-2">
          <strong>Date:</strong> {report.report_date}
        </div>

        <div className="border-t border-r border-black p-2">
          <strong>Customer:</strong> {report.customer || "-"}
        </div>
        <div className="border-t border-r border-black p-2">
          <strong>Supplier:</strong> {report.supplier_subsidiaries || "-"}
        </div>

        <div className="border-t border-r border-black p-2">
          <strong>Part Name:</strong> {report.part_name}
        </div>
        <div className="border-t border-r border-black p-2">
          <strong>Part Number:</strong> {report.part_code}
        </div>
      </div>

      {/* QA Finding */}
      <div className="border border-black p-4 text-center bg-gray-300 font-semibold tracking-wide">
        <div className="border-b border-black bg-gray-100 p-2 font-semibold">
          QA / QC Finding
        </div>

        <div className="grid grid-cols-4">
          <div className="border-r border-black p-2">
            <strong>Lot Size</strong>
            <div>{report.lot_size}</div>
          </div>

          <div className="border-r border-black p-2">
            <strong>Sampling Size</strong>
            <div>{report.sampling_size}</div>
          </div>

          <div className="border-r border-black p-2">
            <strong>Reject Qty</strong>
            <div>{report.reject_quantity}</div>
          </div>

          <div className="p-2">
            <strong>Reject %</strong>
            <div>
              {report.sampling_size && report.reject_quantity
                ? `${(
                  (Number(report.reject_quantity) /
                    Number(report.sampling_size)) *
                  100
                ).toFixed(2)}%`
                : "-"}
            </div>
          </div>
        </div>
        {report.report_defects && report.report_defects.length > 0 && (
          <table className="w-full border-t border-black text-xs">
            <thead>
              <tr className="bg-gray-100">
                <th className="border-r border-black p-1 w-10">No</th>
                <th className="border-r border-black p-1">Defect</th>
                <th className="border-r border-black p-1 w-24">Severity</th>
                <th className=" border-black p-1">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {report.report_defects.map((d) => (
                <tr key={d.id}>
                  <td className="border-r border-black border-t p-1">{d.defect_no}</td>
                  <td className="border-r border-black border-t p-1">{d.defect_description}</td>
                  <td className="border-r border-black border-t p-1">{d.severity}</td>
                  <td className="border-t border-black border-t p-1">{d.remarks || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* sorting/rework item */}
      <div className="border border-black p-4 text-center bg-gray-300 font-semibold tracking-wide">
        <div className="border-b border-black bg-gray-100 p-2 font-semibold">
          Sorting / Rework Item
        </div>

        <div className="grid grid-cols-5 text-center text-xs">
          <div className="border-r border-black p-2">
            Appearance<br />{report.sorting_item_appearance ? "✓" : "-"}
          </div>
          <div className="border-r border-black p-2">
            Function<br />{report.sorting_item_function ? "✓" : "-"}
          </div>
          <div className="border-r border-black p-2">
            Packing<br />{report.sorting_item_packing ? "✓" : "-"}
          </div>
          <div className="border-r border-black p-2">
            Structure<br />{report.sorting_item_structure ? "✓" : "-"}
          </div>
          <div className="p-2">
            Others<br />{report.sorting_item_others ? report.sorting_item_others_text : "-"}
          </div>
        </div>
      </div>

      {/* Sorting Data */}
      <div className="border border-black p-4 text-center bg-gray-300 font-semibold tracking-wide">
        <div className="border-b border-black bg-gray-100 p-2 font-semibold">
          Sorting / Rework Data
        </div>

        <div className="grid grid-cols-3">
          <div className="border-r border-black p-2">
            <strong>Date</strong>
            <div>{report.sorting_date || "-"}</div>
          </div>

          <div className="border-r border-black p-2">
            <strong>Reject Quantity</strong>
            <div>{report.sorting_reject_quantity || "-"}</div>
          </div>

          <div className=" border-black p-2">
            <strong>Manpower</strong>
            <div>{report.sorting_manpower_used || "-"}</div>
          </div>

          <div className="border-t border-r border-black p-2">
            <strong>Time Taken</strong>
            <div>{report.sorting_time_taken || "-"}</div>
          </div>

          <div className="border-t border-r border-black p-2">
            <strong>Type</strong>
            <div>{report.sorting_or_rework}</div>
          </div>

          <div className="border-t  border-black p-2">
            <strong>Supervised By</strong>
            <div>{report.sorting_supervised_by || "-"}</div>
          </div>
        </div>
      </div>

      {/* Process Flow */}
      <div className="border border-black p-4 text-center bg-gray-300 font-semibold tracking-wide">
        <div className="border-b border-black bg-gray-100 p-2 font-semibold">
          Sorting / Rework Process Flow
        </div>

        <ol className="list-decimal space-y-1 p-3 pl-6">
          {report.process_flow_steps?.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </div>

      {/* Signatures */}
      <div className="grid grid-cols-3 border border-black border-t-0 text-center text-xs">
        <div className="border-r border-black p-4">
          <div className="mb-4">{report.reported_by_actionee || "-"}</div>
          <div className="border-t border-black pt-1">
            Reported By (Actionee)
          </div>
        </div>

        <div className="border-r border-black p-4">
          <div className="mb-4">{report.verified_by_qc || "-"}</div>
          <div className="border-t border-black pt-1">
            Verified By (QA/QC)
          </div>
        </div>

        <div className="p-4">
          <div className="mb-4">{report.final_approved_by_qc || "-"}</div>
          <div className="border-t border-black pt-1">
            Approved By (QA/QC)
          </div>
        </div>
      </div>

    </div>
  )
}