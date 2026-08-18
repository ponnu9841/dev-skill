import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-8">
      <div className="space-y-2 border-b pb-6">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="h-10 w-full max-w-xs" />
      <Skeleton className="h-[380px] w-full rounded-xl sm:h-[480px] lg:h-[560px]" />
    </div>
  );
}
