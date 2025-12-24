'use client'

import { useState } from "react"
import { createTransaction, seedCategories } from "@/app/transactions/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PlusCircle } from "lucide-react"

export default function TransactionForm({ categories }: { categories: any[] }) {
  const [open, setOpen] = useState(false)
  
  // Filter categories
  const incomeCategories = categories.filter(c => c.type === 'income')
  const expenseCategories = categories.filter(c => c.type === 'expense')
  
  // State for Income vs Expense
  const [type, setType] = useState('expense')

  async function handleSubmit(formData: FormData) {
    await createTransaction(formData)
    setOpen(false) 
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <PlusCircle className="h-4 w-4" />
          Add Transaction
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Transaction</DialogTitle>
        </DialogHeader>
        
        {categories.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-sm text-slate-500 mb-4">You have no categories yet.</p>
            <Button onClick={() => seedCategories()} variant="outline">
              Generate Default Categories
            </Button>
          </div>
        ) : (
          <form action={handleSubmit} className="grid gap-4 py-4">
            {/* Hidden Type Input to ensure Server Action gets the correct type */}
            <input type="hidden" name="type" value={type} />
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Type</Label>
              <RadioGroup 
                defaultValue="expense" 
                onValueChange={setType} 
                className="col-span-3 flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="income" id="income" />
                  <Label htmlFor="income">Income</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="expense" id="expense" />
                  <Label htmlFor="expense">Expense</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="amount" className="text-right">Amount</Label>
              <Input id="amount" name="amount" type="number" step="0.01" placeholder="0.00" className="col-span-3" required />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="date" className="text-right">Date</Label>
              <Input id="date" name="date" type="date" className="col-span-3" required defaultValue={new Date().toISOString().split('T')[0]} />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="category" className="text-right">Category</Label>
              <div className="col-span-3">
                {/* 
                   CRITICAL FIX: key={type} 
                   This forces the Select component to completely reset when you switch 
                   from Income to Expense, ensuring the list updates correctly.
                */}
                <Select key={type} name="categoryId" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select..." />
                  </SelectTrigger>
                  <SelectContent>
                    {(type === 'income' ? incomeCategories : expenseCategories).map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">Desc</Label>
              <Input id="description" name="description" placeholder="e.g. Rent, Freelance" className="col-span-3" required />
            </div>

            <Button type="submit" className="ml-auto mt-4">Save Transaction</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}