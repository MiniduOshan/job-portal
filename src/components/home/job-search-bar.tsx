import { jobsFormAction } from "@/config/site";
import { MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

interface JobSearchBarProps {
  categories: Array<{ name: string; slug: string }>;
  locations?: string[];
  defaultQuery?: string;
  defaultCategory?: string;
  defaultLocation?: string;
}

export function JobSearchBar({
  categories,
  locations = [],
  defaultQuery = "",
  defaultCategory = "",
  defaultLocation = "",
}: JobSearchBarProps) {
  return (
    <form
      action={jobsFormAction}
      method="GET"
      role="search"
      aria-label="Search job vacancies"
      className="glass-panel grid gap-2.5 rounded-xl p-2.5 sm:grid-cols-[1.5fr_1fr_1fr_auto]"
    >
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" aria-hidden="true" />
        <input
          type="search"
          name="q"
          defaultValue={defaultQuery}
          placeholder="Job title, keyword, or company..."
          className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-foreground placeholder:text-slate-400 transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
        />
      </div>

      <div className="relative flex items-center">
        <select
          name="category"
          aria-label="Category"
          defaultValue={defaultCategory}
          className="h-11 w-full cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-foreground transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="relative flex items-center">
        <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" aria-hidden="true" />
        <input
          type="text"
          name="location"
          list="location-options"
          defaultValue={defaultLocation}
          placeholder="Location or Remote"
          className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-foreground placeholder:text-slate-400 transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
        />
        {locations.length > 0 ? (
          <datalist id="location-options">
            {locations.map((loc) => (
              <option key={loc} value={loc} />
            ))}
          </datalist>
        ) : null}
      </div>

      <Button type="submit" size="lg" className="h-11 rounded-lg px-6">
        Search Jobs
      </Button>
    </form>
  );
}
