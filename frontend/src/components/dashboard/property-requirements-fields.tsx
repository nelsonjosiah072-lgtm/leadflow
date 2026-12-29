import { House } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PropertyRequirements } from "@/data/live-types";
import { selectClass } from "./leads-table";

const PROPERTY_TYPES: { value: PropertyRequirements["property_type"]; label: string }[] = [
  { value: "not-recorded", label: "Not recorded" }, { value: "any", label: "Any type / no preference" },
  { value: "house", label: "House" }, { value: "condo", label: "Condo" },
  { value: "townhouse", label: "Townhouse" }, { value: "apartment", label: "Apartment" },
  { value: "multi-family", label: "Multi-family" }, { value: "land", label: "Land" },
  { value: "commercial", label: "Commercial" }, { value: "other", label: "Other (describe in must-haves)" },
];

export function PropertyRequirementsFields({ value, onChange }: { value: PropertyRequirements; onChange: (next: PropertyRequirements) => void }) {
  const set = <K extends keyof PropertyRequirements>(key: K, next: PropertyRequirements[K]) => onChange({ ...value, [key]: next });
  const numberOrNull = (input: string) => input === "" ? null : Number(input);
  const invalidBudget = value.budget_min !== null && value.budget_max !== null && value.budget_min > value.budget_max;
  return (
    <section className="space-y-4 rounded-xl border border-line bg-slate-50/70 p-4" data-testid="property-requirements-section" aria-labelledby="property-requirements-title">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 id="property-requirements-title" className="flex items-center gap-2 text-sm font-semibold" data-testid="property-requirements-title"><House className="size-4 text-blue-700" aria-hidden="true" />Property requirements</h3>
          <span className="text-[10px] text-ink-muted" data-testid="property-requirements-optional">Optional · USD</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-ink-muted" data-testid="property-requirements-help">Record what the prospect wants. Leave unknown details blank. These private details do not affect readiness scores and are never included in follow-up emails.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="property-budget-min" className="text-xs" data-testid="property-budget-min-label">Minimum budget (USD)</Label>
          <Input id="property-budget-min" type="number" inputMode="decimal" min={0} max={1000000000000} step="0.01" value={value.budget_min ?? ""} onChange={(event) => set("budget_min", numberOrNull(event.target.value))} placeholder="Not recorded" data-testid="property-budget-min" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="property-budget-max" className="text-xs" data-testid="property-budget-max-label">Maximum budget (USD)</Label>
          <Input id="property-budget-max" type="number" inputMode="decimal" min={value.budget_min ?? 0} max={1000000000000} step="0.01" value={value.budget_max ?? ""} onChange={(event) => set("budget_max", numberOrNull(event.target.value))} placeholder="Not recorded" aria-invalid={invalidBudget} aria-describedby={invalidBudget ? "property-budget-error" : undefined} data-testid="property-budget-max" />
        </div>
      </div>
      {invalidBudget && <p id="property-budget-error" role="alert" className="text-xs text-red-700" data-testid="property-budget-error">Maximum budget must be greater than or equal to minimum budget.</p>}
      <div className="grid gap-2">
        <Label htmlFor="property-preferred-areas" className="text-xs" data-testid="property-preferred-areas-label">Preferred areas</Label>
        <Textarea id="property-preferred-areas" value={value.preferred_areas} onChange={(event) => set("preferred_areas", event.target.value)} maxLength={1500} rows={2} placeholder="Neighborhoods, cities or ZIP codes — one per line" data-testid="property-preferred-areas" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="property-type" className="text-xs" data-testid="property-type-label">Property type</Label>
        <select id="property-type" className={`${selectClass} w-full`} value={value.property_type} onChange={(event) => set("property_type", event.target.value as PropertyRequirements["property_type"])} data-testid="property-type">
          {PROPERTY_TYPES.map((type) => <option key={type.value} value={type.value} data-testid={`property-type-option-${type.value}`}>{type.label}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="property-bedrooms-min" className="text-xs" data-testid="property-bedrooms-min-label">Minimum bedrooms</Label>
          <Input id="property-bedrooms-min" type="number" inputMode="numeric" min={0} max={100} step={1} value={value.bedrooms_min ?? ""} onChange={(event) => set("bedrooms_min", numberOrNull(event.target.value))} placeholder="Not recorded" data-testid="property-bedrooms-min" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="property-bathrooms-min" className="text-xs" data-testid="property-bathrooms-min-label">Minimum bathrooms</Label>
          <Input id="property-bathrooms-min" type="number" inputMode="decimal" min={0} max={100} step="0.5" value={value.bathrooms_min ?? ""} onChange={(event) => set("bathrooms_min", numberOrNull(event.target.value))} placeholder="Not recorded" data-testid="property-bathrooms-min" />
        </div>
      </div>
      <p className="text-[11px] leading-relaxed text-ink-muted" data-testid="property-room-count-help">Room counts are minimums. Zero bedrooms includes studios; bathrooms allow half-baths. Blank means not recorded.</p>
      <div className="grid gap-2">
        <Label htmlFor="property-must-haves" className="text-xs" data-testid="property-must-haves-label">Must-haves</Label>
        <Textarea id="property-must-haves" value={value.must_haves} onChange={(event) => set("must_haves", event.target.value)} maxLength={2000} rows={3} placeholder="For example: step-free access, a garage or outdoor space" data-testid="property-must-haves" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="property-deal-breakers" className="text-xs" data-testid="property-deal-breakers-label">Deal-breakers</Label>
        <Textarea id="property-deal-breakers" value={value.deal_breakers} onChange={(event) => set("deal_breakers", event.target.value)} maxLength={2000} rows={3} placeholder="For example: major renovation work or no parking" data-testid="property-deal-breakers" />
      </div>
    </section>
  );
}