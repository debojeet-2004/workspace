import React from "react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip"


function AppProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      enableColorScheme={false}
      disableTransitionOnChange
    >
      <TooltipProvider>
        {children}
      </TooltipProvider>
      <Toaster timeout={1500} limit={5} />
    </ThemeProvider>
  );
}

export default AppProvider;
