"use client";

import { ReactNode } from "react";
import { ThemeProvider as NextThemesProvider, ThemeProviderProps } from "next-themes";

type AppThemeProviderProps = ThemeProviderProps & {
  children: ReactNode;
};

export function ThemeProvider(props: AppThemeProviderProps) {
  return <NextThemesProvider {...props} />;
}
