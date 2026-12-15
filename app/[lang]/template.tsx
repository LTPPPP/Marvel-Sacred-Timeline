'use client';
// Re-mounts on every page change (keyed by path), so the transition plays on each tab or title switch
import { usePathname } from 'next/navigation';
import { Fragment, type ReactNode } from 'react';

export default function Template({ children }: { children: ReactNode }) {
  const path = usePathname();
  return <Fragment key={path}><div className="flip" aria-hidden="true" /><div className="enter">{children}</div></Fragment>;
}
