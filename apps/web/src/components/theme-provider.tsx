import { createContext, useContext, type ReactNode } from "react";

const ThemeContext = createContext("light" as const);

/** The public site has a fixed light theme, identical on the server and client. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return <ThemeContext value="light">{children}</ThemeContext>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
