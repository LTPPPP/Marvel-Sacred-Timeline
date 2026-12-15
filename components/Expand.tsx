'use client';
// Shows the first few items; a button reveals the rest
import { useState, type ReactNode } from 'react';

export default function Expand({ items, first, label, className }: { items: ReactNode[]; first: number; label: string; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ul className={className}>{open ? items : items.slice(0, first)}</ul>
      {!open && items.length > first ? <button className="more" onClick={() => setOpen(true)}>{label}</button> : null}
    </>
  );
}
