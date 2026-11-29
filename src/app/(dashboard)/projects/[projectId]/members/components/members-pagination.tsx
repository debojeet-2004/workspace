"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MembersPagination({
  offset,
  pageSize,
  total,
  onOffsetChange,
}: {
  offset: number;
  pageSize: number;
  total: number;
  onOffsetChange: (offset: number) => void;
}) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.floor(offset / pageSize) + 1;
  const firstItem = total === 0 ? 0 : offset + 1;
  const lastItem = Math.min(offset + pageSize, total);

  return (
    <footer className="flex items-center justify-between gap-3 px-5 py-4">
      <p className="text-xs text-muted-foreground">
        Showing{" "}
        <span className="font-medium tabular-nums text-foreground">
          {firstItem}–{lastItem}
        </span>{" "}
        of{" "}
        <span className="font-medium tabular-nums text-foreground">
          {total}
        </span>{" "}
        members
      </p>
      <nav aria-label="Member pages" className="flex items-center gap-1">
        <Button
          aria-label="Previous page"
          className="size-8 rounded-lg"
          disabled={currentPage === 1}
          onClick={() => onOffsetChange(Math.max(0, offset - pageSize))}
          size="icon-sm"
          variant="outline"
        >
          <ChevronLeft />
        </Button>
        {Array.from({ length: pageCount }, (_, index) => index + 1).map(
          (page) => (
            <Button
              aria-current={page === currentPage ? "page" : undefined}
              aria-label={`Page ${page}`}
              className={
                page === currentPage
                  ? "size-8 rounded-lg border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700 hover:text-white"
                  : "size-8 rounded-lg"
              }
              key={page}
              onClick={() => onOffsetChange((page - 1) * pageSize)}
              size="icon-sm"
              variant={page === currentPage ? "default" : "outline"}
            >
              {page}
            </Button>
          ),
        )}
        <Button
          aria-label="Next page"
          className="size-8 rounded-lg"
          disabled={currentPage >= pageCount}
          onClick={() =>
            onOffsetChange(
              Math.min((pageCount - 1) * pageSize, offset + pageSize),
            )
          }
          size="icon-sm"
          variant="outline"
        >
          <ChevronRight />
        </Button>
      </nav>
    </footer>
  );
}
