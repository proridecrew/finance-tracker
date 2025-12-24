'use server'

import { createClient } from '@/utils/supabase/server'

export async function getDashboardData(year: number) {
  const supabase = await createClient()
  const user = await supabase.auth.getUser()
  const userId = user.data.user?.id

  if (!userId) return { transactions: [], incomeTotal: 0, expenseTotal: 0, monthlyData: [], totalBudget: 0 }

  // 1. Get Transactions
  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('year', year)
    .order('date', { ascending: false })

  // 2. Get Categories (to map IDs to types)
  const { data: categories } = await supabase.from('categories').select('id, type, name')
  const categoryMap = new Map(categories?.map(c => [c.id, c.type]))
  const categoryNameMap = new Map(categories?.map(c => [c.id, c.name]))

  // 3. Get Budgets (to calculate total yearly budget)
  const { data: budgets } = await supabase.from('budget_templates').select('amount')
  const monthlyBudgetTotal = budgets?.reduce((sum, b) => sum + Number(b.amount), 0) || 0
  const totalBudget = monthlyBudgetTotal * 12 // Simplified: 12 months of standard budget

  // 4. Calculate Totals & Monthly Data
  let incomeTotal = 0
  let expenseTotal = 0
  
  // Initialize 12 months with 0
  const monthlyStats = Array.from({ length: 12 }, (_, i) => ({
    name: new Date(0, i).toLocaleString('default', { month: 'short' }), // Jan, Feb...
    income: 0,
    expense: 0
  }))

  const enrichedTransactions = (transactions || []).map(t => {
    const type = categoryMap.get(t.category_id) || 'expense'
    const amount = Number(t.amount)
    const monthIndex = new Date(t.date).getMonth() // 0 = Jan

    if (type === 'income') {
      incomeTotal += amount
      monthlyStats[monthIndex].income += amount
    } else {
      expenseTotal += amount
      monthlyStats[monthIndex].expense += amount
    }
    
    return { 
      ...t, 
      type, 
      category_name: categoryNameMap.get(t.category_id) || 'Uncategorized' 
    }
  })

  return {
    transactions: enrichedTransactions,
    incomeTotal,
    expenseTotal,
    monthlyData: monthlyStats,
    totalBudget
  }
}