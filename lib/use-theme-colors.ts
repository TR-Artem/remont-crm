"use client";

import { useEffect, useState } from "react";

// Recharts пишет fill и stroke атрибутами SVG, а в атрибутах CSS-переменные не работают.
// Поэтому читаем значения переменных в hex и пересчитываем при смене темы.
export function useThemeColors<T extends Record<string, string>>(vars: T): Record<keyof T, string> {
  const [colors, setColors] = useState<Record<keyof T, string>>(() =>
    typeof document === "undefined" ? placeholder(vars) : resolve(vars)
  );

  useEffect(() => {
    const update = () => setColors(resolve(vars));
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
    // vars — константа компонента, пересчёт нужен только при смене темы
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return colors;
}

function placeholder<T extends Record<string, string>>(vars: T): Record<keyof T, string> {
  const out = {} as Record<keyof T, string>;
  for (const key of Object.keys(vars) as (keyof T)[]) out[key] = "#888888";
  return out;
}

function resolve<T extends Record<string, string>>(vars: T): Record<keyof T, string> {
  const style = getComputedStyle(document.documentElement);
  const out = {} as Record<keyof T, string>;
  for (const key of Object.keys(vars) as (keyof T)[]) {
    out[key] = style.getPropertyValue(vars[key]).trim() || "#888888";
  }
  return out;
}
