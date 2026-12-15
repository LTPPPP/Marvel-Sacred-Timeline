'use client';
// Hiện vài mục đầu, bấm nút thì hiện hết
import { useState } from 'react';

export default function Expand({ items, first, label, className }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ul className={className}>{open ? items : items.slice(0, first)}</ul>
      {!open && items.length > first ? <button className="more" onClick={() => setOpen(true)}>{label}</button> : null}
    </>
  );
}
