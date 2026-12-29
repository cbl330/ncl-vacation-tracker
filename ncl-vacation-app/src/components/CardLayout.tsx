"use client";

import { cardGridClass, useCardView } from "@/components/ViewToggle";

export function CardLayout({ children }: { children: React.ReactNode }) {
  const { view } = useCardView();
  return <div className={cardGridClass(view)}>{children}</div>;
}
