import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { RotateCcw, Search } from "lucide-react"

const accommodationTypes = [
  { id: "Single_room", label: "Single room" },
  { id: "Sharing_room", label: "Shared room" },
  { id: "Student_accommodation", label: "Student accommodation" },
  { id: "Guesthouse", label: "Guesthouse" },
  { id: "Flat", label: "Flat" },
  { id: "Apartment", label: "Apartment" },
  { id: "House", label: "House" },
  { id: "Cottage", label: "Cottage" },
]

export interface PropertyFilters {
  search: string
  nsfasAccredited: boolean
  accommodationTypes: string[]
  maxPrice: number
}

interface SearchFilterProps {
  onApply: (filters: PropertyFilters) => void
}

export default function SearchFilter({ onApply }: SearchFilterProps) {
  const [search, setSearch] = useState("")
  const [nsfasAccredited, setNsfasAccredited] = useState(false)
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])
  const [maxPrice, setMaxPrice] = useState(20000)

  function toggleType(type: string) {
    setSelectedTypes((current) =>
      current.includes(type)
        ? current.filter((item) => item !== type)
        : [...current, type]
    )
  }

  function resetFilters() {
    setSearch("")
    setNsfasAccredited(false)
    setSelectedTypes([])
    setMaxPrice(20000)

    onApply({
      search: "",
      nsfasAccredited: false,
      accommodationTypes: [],
      maxPrice: 20000,
    })
  }

  function applyFilters() {
    onApply({
      search,
      nsfasAccredited,
      accommodationTypes: selectedTypes,
      maxPrice,
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        placeholder="Search location or accommodation..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") applyFilters()
        }}
        className="min-w-0 flex-1"
      />

      <Popover>
        <PopoverTrigger render={<Button variant="outline" className="gap-2" />}>
          <Search className="h-4 w-4" />
          Filters
          {(nsfasAccredited ||
            selectedTypes.length > 0 ||
            maxPrice < 20000) && (
            <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
              {selectedTypes.length +
                (nsfasAccredited ? 1 : 0) +
                (maxPrice < 20000 ? 1 : 0)}
            </span>
          )}
        </PopoverTrigger>

        <PopoverContent align="end" className="w-[340px] space-y-6">
          <section className="space-y-3">
            <h3 className="font-semibold">NSFAS</h3>

            <div className="flex items-center gap-3">
              <Checkbox
                id="nsfas"
                checked={nsfasAccredited}
                onCheckedChange={(checked) =>
                  setNsfasAccredited(checked === true)
                }
              />
              <label htmlFor="nsfas" className="cursor-pointer text-sm">
                NSFAS-accredited accommodation
              </label>
            </div>
          </section>

          <div className="border-t" />

          <section className="space-y-3">
            <h3 className="font-semibold">Accommodation type</h3>

            {accommodationTypes.map((type) => (
              <div key={type.id} className="flex items-center gap-3">
                <Checkbox
                  id={type.id}
                  checked={selectedTypes.includes(type.id)}
                  onCheckedChange={() => toggleType(type.id)}
                />
                <label htmlFor={type.id} className="cursor-pointer text-sm">
                  {type.label}
                </label>
              </div>
            ))}
          </section>

          <div className="border-t" />

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Maximum monthly rent</h3>
              <span className="text-sm font-medium">
                {maxPrice === 20000
                  ? "Any"
                  : `R${maxPrice.toLocaleString("en-ZA")}`}
              </span>
            </div>

            <input
              type="range"
              min="1000"
              max="20000"
              step="500"
              value={maxPrice}
              onChange={(event) => setMaxPrice(Number(event.target.value))}
              className="w-full cursor-pointer accent-primary"
            />

            <div className="flex justify-between text-xs text-muted-foreground">
              <span>R1,000</span>
              <span>R20,000+</span>
            </div>
          </section>

          <div className="border-t" />

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 gap-2"
              onClick={resetFilters}
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>

            <Button className="flex-1" onClick={applyFilters}>
              Apply filters
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
