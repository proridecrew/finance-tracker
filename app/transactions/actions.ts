'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createTransaction(formData: FormData) {
  const supabase = await createClient()
  
  const amount = parseFloat(formData.get('amount') as string)
  const type = formData.get('type') as string
  // If expense, make amount negative for easier math later, or keep positive and rely on category type.
  // Let's keep it simple: stored as positive number, but category determines type.
  
  const { error } = await supabase.from('transactions').insert({
    description: formData.get('description'),
    amount: amount,
    date: formData.get('date'), // Format YYYY-MM-DD
    category_id: formData.get('categoryId'),
    user_id: (await supabase.auth.getUser()).data.user?.id
  })

  if (error) {
    console.error(error)
    return { error: 'Failed to create transaction' }
  }

  revalidatePath('/')
  return { success: true }
}

export async function seedCategories() {
  const supabase = await createClient()
  await supabase.rpc('seed_default_categories')
  revalidatePath('/')
}