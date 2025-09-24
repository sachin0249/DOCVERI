"use client";

import { LogoIcon } from "@/components/icons";
import { ThemeToggle } from "../theme-toggle";
import { HelpCircle, Info } from "lucide-react";
import HelpDialog from "./help-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";
import InfoDialog from "./info-dialog";

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur-sm md:px-6">
      <div className="flex items-center gap-3">
        <LogoIcon className="h-7 w-7 text-primary" />
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Trust Navigator
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <InfoDialog />
        <HelpDialog />
      </div>
    </header>
  );
}
