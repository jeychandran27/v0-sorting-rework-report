import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ClipboardCheck, ArrowRight, Shield, Mail, Users } from "lucide-react"
import Image from "next/image"
export default async function HomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    redirect("/dashboard")
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <div className="flex items-center gap-3">
          <Image
            src="/sdm_logo.png"
            alt="Seiko Denki Logo"
            width={100}
            height={100}
          />
          <span className="text-xl font-bold tracking-tight">
            SEIKO DENKI (M) SDN. BHD.
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/auth/login">
            <Button variant="ghost" size="sm">Sign In</Button>
          </Link>
          <Link href="/auth/sign-up">
            <Button size="sm">Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center p-6">
        <div className="flex max-w-2xl flex-col items-center gap-8 text-center">
          <div className="flex flex-col gap-4">
            <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
              Sorting / Rework Report System J
            </h1>
            <p className="text-lg leading-relaxed text-muted-foreground text-pretty">
              Digital QA/QC report management for SEIKO DENKI (M) SDN. BHD.
              Streamline communication between OQC and Production departments.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/auth/sign-up">
              <Button size="lg">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button variant="outline" size="lg">
                Sign In
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 pt-8 sm:grid-cols-3">
            <FeatureCard
              icon={<Users className="h-5 w-5 text-primary" />}
              title="Two Department Workflow"
              description="OQC creates reports, Production fills sorting data, OQC does re-inspection."
            />
            <FeatureCard
              icon={<Mail className="h-5 w-5 text-primary" />}
              title="Email Notifications"
              description="Automatic email alerts when reports move between departments."
            />
            <FeatureCard
              icon={<Shield className="h-5 w-5 text-primary" />}
              title="Secure & Tracked"
              description="Role-based access with full audit trail and status tracking."
            />
          </div>
        </div>
      </main>

      <footer className="border-t px-6 py-4 text-center text-sm text-muted-foreground">
        SEIKO DENKI (M) SDN. BHD. - Quality Control System  ~Designed by JEYCHANDRAN
      </footer>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border bg-card p-6 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
        {icon}
      </div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
    </div>
  )
}
