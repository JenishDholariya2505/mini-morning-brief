import type { ReactNode } from "react";
import { PageHeader } from "./page-header";

/** Same layout as the brief page, so little moves when the data arrives. */
export function BriefSkeleton() {
  return (
    <SkeletonPage
      title="Morning brief"
      headerSlot={<Bone className="mt-6 h-11 w-62" />}
    >
      <div className="over-header mb-6 grid grid-cols-2 gap-px overflow-hidden panel bg-line lg:grid-cols-4">
        {repeat(4, (key) => (
          <div key={key} className="grid gap-2.5 bg-card px-5 py-4">
            <Bone className="h-3.5 w-24" />
            <Bone className="h-6 w-16" />
          </div>
        ))}
      </div>
      <Panel className="mb-6">
        <Bone className="h-6 w-48" />
        <Bone className="mt-3 h-4 w-3/4" />
        <div className="mt-6 grid gap-x-8 gap-y-6 lg:grid-cols-[1fr_20rem]">
          <Bone className="h-72 sm:h-96" />
          <div className="grid content-start gap-6">
            {repeat(8, (key) => (
              <Bone key={key} className="h-4" />
            ))}
          </div>
        </div>
      </Panel>
      <div className="mb-4 flex flex-wrap gap-2">
        {repeat(5, (key) => (
          <Bone key={key} className="h-10 w-24" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {repeat(6, (key) => (
          <CardSkeleton key={key} />
        ))}
      </div>
    </SkeletonPage>
  );
}

export function WatchlistSkeleton() {
  return (
    <SkeletonPage title="Watchlist">
      <div className="over-header grid gap-6 md:grid-cols-2">
        <Panel className="grid gap-7">
          <Bone className="h-6 w-32" />
          {repeat(6, (key) => (
            <div key={key} className="flex items-center justify-between">
              <div className="grid gap-2">
                <Bone className="h-4 w-28" />
                <Bone className="h-3.5 w-44" />
              </div>
              <Bone className="h-10 w-24" />
            </div>
          ))}
        </Panel>
      </div>
    </SkeletonPage>
  );
}

interface SkeletonPageProps {
  title: string;
  headerSlot?: ReactNode;
  children: ReactNode;
}

function SkeletonPage({ title, headerSlot, children }: SkeletonPageProps) {
  return (
    <>
      <PageHeader title={title} summary="Loading the latest data…">
        {headerSlot}
      </PageHeader>
      <main className="container-page pt-6 pb-12" aria-busy>
        <div aria-hidden>{children}</div>
      </main>
    </>
  );
}

function CardSkeleton() {
  return (
    <Panel className="grid gap-4">
      <div className="flex justify-between">
        <div className="grid gap-2">
          <Bone className="h-5 w-28" />
          <Bone className="h-3.5 w-36" />
        </div>
        <Bone className="h-7 w-24" />
      </div>
      <Bone className="h-6 w-40" />
      <Bone className="h-4 w-full" />
      <Bone className="h-24 w-full" />
      <div className="grid grid-cols-3 gap-3 border-t border-line pt-4">
        {repeat(3, (key) => (
          <Bone key={key} className="h-9" />
        ))}
      </div>
    </Panel>
  );
}

function Panel({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return <div className={`panel bg-card p-5 ${className}`}>{children}</div>;
}

function Bone({ className }: { className: string }) {
  return <div className={`bone rounded ${className}`} />;
}

function repeat(count: number, render: (key: number) => ReactNode) {
  return Array.from({ length: count }, (_, index) => render(index));
}
