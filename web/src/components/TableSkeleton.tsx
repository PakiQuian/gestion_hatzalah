"use client";

import React from "react";

type TableSkeletonProps = {
  rows?: number;
  cols?: number;
};

export default function TableSkeleton({
  rows = 5,
  cols = 5,
}: TableSkeletonProps) {
  return (
    <div className="w-full">
      <div
        className="grid"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {[...Array(rows)].map((_, r) => (
          <React.Fragment key={r}>
            {[...Array(cols)].map((__, c) => (
              <div key={c} className="py-3 px-2">
                <div className="h-4 w-full animate-pulse rounded-md bg-foreground/10" />
              </div>
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
