import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex w-full flex-col gap-5">
      <div className="grid w-full gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(280px,340px)] xl:items-stretch">
        <Skeleton className="h-56 w-full rounded-2xl xl:col-start-1 xl:row-start-1" />
        <Skeleton className="h-56 w-full rounded-2xl max-xl:order-first xl:col-start-2 xl:row-start-1" />
      </div>
      <Skeleton className="h-96 w-full rounded-2xl" />
    </div>
  );
}
