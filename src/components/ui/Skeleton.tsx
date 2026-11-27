import React from "react";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export function Skeleton({ className = "", ...props }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-[var(--bg-band)] border border-[var(--border-ink)]/25 ${className}`}
      {...props}
    />
  );
}

export default Skeleton;
