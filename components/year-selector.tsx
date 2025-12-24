'use client'

import { useRouter, useSearchParams } from "next/navigation"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function YearSelector({ years }: { years: number[] }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentYear = searchParams.get('year') || new Date().getFullYear().toString()

  return (
    <Select
      value={currentYear}
      onValueChange={(value) => {
        router.push(`/?year=${value}`)
      }}
    >
      <SelectTrigger className="w-[180px] bg-white">
        <SelectValue placeholder="Select Year" />
      </SelectTrigger>
      <SelectContent>
        {years.map((year) => (
          <SelectItem key={year} value={year.toString()}>
            {year}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}