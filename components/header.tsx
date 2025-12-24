import { signOut } from "@/app/login/actions"
import { Button } from "@/components/ui/button"
import { CreditCard, LayoutDashboard, PieChart } from "lucide-react"
import Link from "next/link"

export default function Header() {
  return (
    <header className="border-b bg-white">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-slate-800">
          <CreditCard className="w-6 h-6" />
          <span>FinanceTracker</span>
        </Link>
        
        <nav className="flex gap-4">
          <Link href="/">
            <Button variant="ghost" className="gap-2">
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </Button>
          </Link>
          <Link href="/budgets">
            <Button variant="ghost" className="gap-2">
              <PieChart className="w-4 h-4" /> Budgets
            </Button>
          </Link>
        </nav>

        <form action={signOut}>
          <Button variant="ghost">Sign Out</Button>
        </form>
      </div>
    </header>
  )
}