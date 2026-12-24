import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">404</p>
      <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-foreground">
        Page Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        The vacancy or page you are looking for may have expired, been archived, or moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/jobs">Browse Open Jobs</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Return Home</Link>
        </Button>
      </div>
    </div>
  );
}
