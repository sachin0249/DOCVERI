
"use client";

import { type AnalysisStep } from "@/app/actions";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Loader2 } from "lucide-react";

interface AnalysisStatusProps {
  steps: AnalysisStep[];
}

const getStepIcon = (status: AnalysisStep["status"]) => {
  switch (status) {
    case 'running':
      return <Loader2 className="h-5 w-5 animate-spin text-primary" />;
    case 'complete':
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    case 'error':
      return <CheckCircle className="h-5 w-5 text-destructive" />; // Replace with a more appropriate error icon if available
    default:
      return null;
  }
};

export default function AnalysisStatus({ steps }: AnalysisStatusProps) {
  return (
    <Card className="w-full fade-in">
      <CardContent className="p-6">
        <div className="space-y-4">
            <h3 className="text-lg font-medium text-center text-foreground">Analyzing...</h3>
            <ul className="space-y-3">
            {steps.map((step, index) => (
                <li key={index} className="flex items-center gap-4 text-sm">
                <div>{getStepIcon(step.status)}</div>
                <span className={step.status === 'running' ? 'text-foreground' : 'text-muted-foreground'}>
                    {step.name}
                </span>
                </li>
            ))}
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}
