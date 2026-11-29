"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function IssuePagination({
  offset,
  pageSize,
  total,
  onOffsetChange,
  onPageSizeChange,
}: {
  offset: number;
  pageSize: number;
  total: number;
  onOffsetChange: (offset: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.floor(offset / pageSize) + 1;
  const firstItem = total === 0 ? 0 : offset + 1;
  const lastItem = Math.min(offset + pageSize, total);
  const pageNumbers = Array.from(
    { length: pageCount },
    (_, index) => index + 1,
  );

  return (
    <footer className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>
          Showing{" "}
          <span className="font-medium tabular-nums text-foreground">
            {firstItem}–{lastItem}
          </span>{" "}
          of{" "}
          <span className="font-medium tabular-nums text-foreground">
            {total}
          </span>{" "}
          issues
        </span>
        <span aria-hidden="true" className="h-3.5 w-px bg-border" />
        <label className="flex items-center gap-2">
          Rows
          <Select
            onValueChange={(value) => {
              if (value) onPageSizeChange(Number(value));
            }}
            value={String(pageSize)}
          >
            <SelectTrigger
              aria-label="Rows per page"
              className="h-8 min-w-16 rounded-lg border-border/70 bg-background px-2 shadow-none"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="6">6</SelectItem>
              <SelectItem value="12">12</SelectItem>
              <SelectItem value="18">18</SelectItem>
            </SelectContent>
          </Select>
        </label>
      </div>

      <nav aria-label="Issue pages" className="flex items-center gap-1">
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
        {pageNumbers.map((page) => (
          <Button
            aria-current={page === currentPage ? "page" : undefined}
            aria-label={`Page ${page}`}
            className={
              page === currentPage
                ? "size-8 rounded-lg border-foreground bg-foreground text-background hover:bg-foreground/90 hover:text-background"
                : "size-8 rounded-lg"
            }
            key={page}
            onClick={() => onOffsetChange((page - 1) * pageSize)}
            size="icon-sm"
            variant={page === currentPage ? "default" : "outline"}
          >
            {page}
          </Button>
        ))}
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
