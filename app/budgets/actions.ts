'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateBudget(categoryId: string, amount: number) {
  const supabase = await createClient()
  const user = await supabase.auth.getUser()
  const userId = user.data.user?.id

  if (!userId) return { error: 'Unauthorized' }

  // Upsert: Insert if new, Update if exists
  const { error } = await supabase
    .from('budget_templates')
    .upsert(
      { 
        user_id: userId, 
        category_id: categoryId, 
        amount: amount 
      },
      { onConflict: 'user_id, category_id' }
    )

  if (error) {
    console.error('Error saving budget:', error)
    return { error: 'Failed to save budget' }
  }

  revalidatePath('/budgets')
  revalidatePath('/') // Update dashboard too
  return { success: true }
}