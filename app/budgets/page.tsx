import { createClient } from "@/utils/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { redirect } from "next/navigation"
import { BudgetRow } from "./budget-row" // <--- Import the new component

export default async function BudgetPage() {
  const supabase = await createClient()

  // 1. Check Auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  // 2. Fetch Expense Categories
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('type', 'expense')
    .order('name')

  // 3. Fetch Existing Budget Templates
  const { data: budgets } = await supabase
    .from('budget_templates')
    .select('category_id, amount')

  // 4. Create a Map for easy lookup
  const budgetMap = new Map(budgets?.map(b => [b.category_id, b.amount]))

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Monthly Budgets</h1>
        <Button variant="outline" asChild>
            <a href="/">Back to Dashboard</a>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Set Default Monthly Limits</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {categories?.map((category) => {
            const currentBudget = budgetMap.get(category.id) || 0
            
            return (
              <BudgetRow 
                key={category.id}
                categoryId={category.id}
                name={category.name}
                amount={currentBudget}
              />
            )
          })}
          
          {categories?.length === 0 && (
             <p className="text-slate-500 text-center">No expense categories found.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}