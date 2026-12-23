import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  summary?: string;
  /** Decoration behind the text. */
  backdrop?: ReactNode;
  children?: ReactNode;
}

export function PageHeader({
  title,
  summary,
  backdrop,
  children,
}: PageHeaderProps) {
  return (
    <div className="page-header on-header relative isolate overflow-hidden bg-header text-white">
      <div className="absolute inset-0 -z-10">{backdrop}</div>
      <div className="container-page flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pt-8 sm:pt-10">
        <div>
          <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
            {title}
          </h1>
          {summary && <p className="mt-2 text-header-muted">{summary}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
