'use client'

import { useState } from "react"
import { updateBudget } from "./actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast" // Optional, if you have toast set up, otherwise we skip

export function BudgetRow({ 
  categoryId, 
  name, 
  amount 
}: { 
  categoryId: string, 
  name: string, 
  amount: number 
}) {
  const [currentAmount, setCurrentAmount] = useState(amount)
  const [savedAmount, setSavedAmount] = useState(amount)
  const [isLoading, setIsLoading] = useState(false)

  // The button is active ONLY if the value is different from what's saved
  const isDirty = parseFloat(currentAmount.toString()) !== parseFloat(savedAmount.toString())

  async function handleSave() {
    setIsLoading(true)
    await updateBudget(categoryId, Number(currentAmount))
    setSavedAmount(currentAmount) // Update our "baseline" so button goes grey again
    setIsLoading(false)
  }

  return (
    <div className="flex items-center justify-between gap-4 p-4 border rounded-lg bg-white">
      <div className="flex-1">
        <Label className="text-base font-medium">{name}</Label>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-slate-500">RM</span>
        <Input 
          type="number" 
          value={currentAmount}
          onChange={(e) => setCurrentAmount(Number(e.target.value))}
          className="w-32" 
          placeholder="0.00"
        />
        <Button 
          onClick={handleSave} 
          disabled={!isDirty || isLoading}
          size="sm"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
        </Button>
      </div>
    </div>
  )
}