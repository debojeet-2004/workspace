import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col gap-4 py-3">
      <Skeleton className="h-9 w-36 rounded-xl" />
      <Skeleton className="w-full flex-1 rounded-2xl" />
      <Skeleton className="h-24 w-full rounded-2xl" />
    </div>
  );
}
