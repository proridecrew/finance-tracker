import { getDashboardData } from "./actions"
import { YearSelector } from "@/components/year-selector"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, TrendingDown, TrendingUp, PiggyBank } from "lucide-react"
import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import TransactionForm from "@/components/transaction-form"
import { OverviewChart } from "@/components/overview-chart"
import { Progress } from "@/components/ui/progress"

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>
}) {
  const supabase = await createClient()

  // 1. Check Auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  // 2. Get Selected Year
  const params = await searchParams
  const selectedYear = Number(params.year) || new Date().getFullYear()

  // 3. Fetch Data
  const { incomeTotal, expenseTotal, transactions, monthlyData, totalBudget } = await getDashboardData(selectedYear)
  const balance = incomeTotal - expenseTotal
  
  // Calculate Budget Progress
  const budgetPercent = totalBudget > 0 ? (expenseTotal / totalBudget) * 100 : 0
  const remainingBudget = totalBudget - expenseTotal

  // 4. Fetch Categories
  const { data: categories } = await supabase.from('categories').select('*')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500 hidden md:inline">Filter by Year:</span>
          <YearSelector years={[2024, 2025, 2026]} />
          <TransactionForm categories={categories || []} />
        </div>
      </div>

      {/* Budget Progress Bar */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Yearly Budget Usage</CardTitle>
          <PiggyBank className="h-4 w-4 text-slate-500" />
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-bold">
              {budgetPercent.toFixed(1)}% Used
            </span>
            <span className="text-sm text-slate-500">
              RM {expenseTotal.toFixed(0)} / RM {totalBudget.toFixed(0)}
            </span>
          </div>
          <Progress value={budgetPercent} className="h-2" />
          <p className="text-xs text-slate-500 mt-2">
            {remainingBudget >= 0 
              ? `You have RM ${remainingBudget.toFixed(2)} remaining for ${selectedYear}.` 
              : `You are over budget by RM ${Math.abs(remainingBudget).toFixed(2)}!`}
          </p>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">RM {balance.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-600">Total Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">RM {incomeTotal.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-600">Total Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">RM {expenseTotal.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Chart & Transactions */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Income vs Expense</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <OverviewChart data={monthlyData} />
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {transactions.length === 0 ? (
                <p className="text-sm text-slate-500">No transactions found for {selectedYear}.</p>
              ) : (
                transactions.slice(0, 5).map((t) => (
                  <div key={t.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                    <div>
                      <p className="font-medium text-sm">{t.description}</p>
                      <p className="text-xs text-slate-500">{t.category_name} • {t.date}</p>
                    </div>
                    <div className={`font-bold ${t.type === 'income' ? 'text-green-600' : 'text-slate-900'}`}>
                      {t.type === 'income' ? '+' : '-'} RM {Number(t.amount).toFixed(2)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}