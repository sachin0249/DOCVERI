"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";
import { steps } from "../trust-navigator/how-it-works";

export default function InfoDialog() {
  return (
    <Dialog>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="How it works">
                <Info className="h-5 w-5" />
              </Button>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent>
            <p>How It Works</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle className="text-2xl text-center">How It Works</DialogTitle>
          <DialogDescription className="text-center">
            A step-by-step guide to how Trust Navigator analyzes content.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
            <div className="grid gap-8 md:grid-cols-2">
                {steps.map((step, index) => (
                <div key={index} className="flex flex-col items-center text-center p-4">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    {step.icon}
                    </div>
                    <h3 className="mb-2 text-lg font-semibold">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
                ))}
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
