import { ViewTransition } from "react";

/**
 * Sahifa almashganda eskisi so'nib, yangisi ko'rinadi (globals.css,
 * «ANIMATSIYALAR»). Har sahifada bo'lishi kerak: layout almashmagani uchun
 * u yerda ishlamaydi. Qo'llamaydigan brauzerda sahifa shunchaki ochiladi.
 */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
