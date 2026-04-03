import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardShell } from "@/components/dashboard-shell"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const department = user.user_metadata?.department || "oqc"
  const fullName = user.user_metadata?.full_name || user.email || "User"

  return (
    <DashboardShell
      userEmail={user.email || ""}
      userName={fullName}
      department={department}
    >
      {children}
    </DashboardShell>
  )
}
