"use client";

import { useEffect } from "react";
import { useFormState } from "react-dom";
import { useToast } from "@/hooks/use-toast";
import { analyzeContentAction, type AnalysisState } from "@/app/actions";
import ContentForm from "@/components/trust-navigator/content-form";
import AnalysisResult from "@/components/trust-navigator/analysis-result";
import { Card, CardContent } from "@/components/ui/card";
import { LogoIcon } from "../icons";

const initialState: AnalysisState = {};

export default function ContentAnalyzer() {
  const [state, formAction] = useFormState(analyzeContentAction, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.error) {
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: state.error,
      });
    }
  }, [state.error, toast]);

  return (
    <div className="w-full max-w-2xl space-y-8">
      <ContentForm formAction={formAction} />
      {state.result ? (
        <AnalysisResult result={state.result} />
      ) : (
        !state.error && (
            <Card className="w-full animate-fade-in">
                <CardContent className="flex flex-col items-center justify-center p-10 text-center">
                    <LogoIcon className="h-12 w-12 text-muted-foreground/50 mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground">Welcome to Trust Navigator</h3>
                    <p className="text-sm text-muted-foreground/80">Enter any digital content to begin your safety analysis.</p>
                </CardContent>
            </Card>
        )
      )}
    </div>
  );
}
