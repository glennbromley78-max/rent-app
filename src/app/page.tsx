import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Building2, MessageSquare, Eye, Rocket } from "lucide-react";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2 font-bold text-xl">
            <Building2 className="h-6 w-6 text-primary" />
            RentTracker Builder
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Button asChild>
                <Link href="/builder">Go to Builder</Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button asChild>
                  <Link href="/signup">Get Started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
            Build Your Rent Tracker
            <br />
            <span className="text-primary">With AI</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
            Describe what you want in plain English. Our AI agent builds your
            rent tracking SaaS app in real-time. No coding required.
          </p>
          <div className="mt-10 flex gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href={user ? "/builder" : "/signup"}>
                Start Building
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="#features">Learn More</Link>
            </Button>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="flex flex-col items-center text-center p-6 rounded-lg border bg-card">
              <MessageSquare className="h-10 w-10 text-primary mb-4" />
              <h3 className="font-semibold text-lg mb-2">Chat to Build</h3>
              <p className="text-muted-foreground text-sm">
                Describe features in natural language. The AI agent creates
                components, pages, and APIs for you.
              </p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-lg border bg-card">
              <Eye className="h-10 w-10 text-primary mb-4" />
              <h3 className="font-semibold text-lg mb-2">Live Preview</h3>
              <p className="text-muted-foreground text-sm">
                See your app update in real-time as the AI generates code.
                Iterate until it&apos;s perfect.
              </p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-lg border bg-card">
              <Rocket className="h-10 w-10 text-primary mb-4" />
              <h3 className="font-semibold text-lg mb-2">Deploy Instantly</h3>
              <p className="text-muted-foreground text-sm">
                One-click deploy to production. Your rent tracker SaaS is ready
                for tenants and landlords.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          RentTracker Builder — AI-powered SaaS app builder
        </div>
      </footer>
    </div>
  );
}
