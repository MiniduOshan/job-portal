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
      action="/jobs"
      method="GET"
      role="search"
      aria-label="Search job vacancies"
      className="grid gap-2.5 rounded-xl border border-border-strong bg-surface p-2.5 shadow-sm sm:grid-cols-[1.5fr_1fr_1fr_auto]"
    >
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3 h-4 w-4 text-muted" aria-hidden="true" />
        <input
          type="search"
          name="q"
          defaultValue={defaultQuery}
          placeholder="Job title, keyword, or company..."
          className="h-11 w-full rounded-md border border-transparent bg-surface-muted/70 pl-9 pr-3 text-sm text-foreground placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none"
        />
      </div>

      <select
        name="category"
        aria-label="Category"
        defaultValue={defaultCategory}
        className="h-11 w-full rounded-md border border-transparent bg-surface-muted/70 px-3 text-sm text-foreground focus:border-primary focus:bg-surface focus:outline-none"
      >
        <option value="">All Categories</option>
        {categories.map((cat) => (
          <option key={cat.slug} value={cat.slug}>
            {cat.name}
          </option>
        ))}
      </select>

      <div className="relative flex items-center">
        <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-muted" aria-hidden="true" />
        <input
          type="text"
          name="location"
          list="location-options"
          defaultValue={defaultLocation}
          placeholder="Location (e.g. Remote)"
          className="h-11 w-full rounded-md border border-transparent bg-surface-muted/70 pl-9 pr-3 text-sm text-foreground placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none"
        />
        {locations.length > 0 ? (
          <datalist id="location-options">
            {locations.map((loc) => (
              <option key={loc} value={loc} />
            ))}
          </datalist>
        ) : null}
      </div>

      <Button type="submit" size="lg" className="h-11 px-6">
        Search Jobs
      </Button>
    </form>
  );
}
