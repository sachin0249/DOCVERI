"use client";

import { useEffect } from "react";
import { useActionState } from "react";
import { useToast } from "@/hooks/use-toast";
import { analyzeContentAction, type AnalysisState } from "@/app/actions";
import ContentForm from "@/components/trust-navigator/content-form";
import AnalysisResult from "@/components/trust-navigator/analysis-result";
import { Card, CardContent } from "@/components/ui/card";
import { LogoIcon } from "../icons";
import { Shield, ShieldAlert } from "lucide-react";

const initialState: AnalysisState = {};

export default function ContentAnalyzer() {
  const [state, formAction] = useActionState(analyzeContentAction, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.error) {
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: state.error,
      });
    }
    if (state.result) {
        toast({
            variant: state.result.isSafe ? "success" : "destructive",
            title: state.result.isSafe ? "Content Verified" : "Potential Risk Detected",
            description: state.result.isSafe ? "The analyzed content appears to be safe." : "Proceed with caution. See the report for details.",
            action: state.result.isSafe ? <Shield className="text-green-500" /> : <ShieldAlert className="text-white" />,
        })
    }
  }, [state, toast]);

  return (
    <div className="w-full max-w-3xl space-y-8 px-4">
      <ContentForm formAction={formAction} />
      {state.result ? (
        <AnalysisResult result={state.result} webContext={state.webContext} isBlacklisted={state.isBlacklisted}/>
      ) : (
        !state.error && (
            <Card className="w-full fade-in border-dashed">
                <CardContent className="flex flex-col items-center justify-center p-10 text-center">
                    <LogoIcon className="h-16 w-16 text-muted-foreground/30 mb-6" />
                    <h3 className="text-xl font-medium text-muted-foreground">Welcome to Trust Navigator</h3>
                    <p className="text-sm text-muted-foreground/80 max-w-md mx-auto">
                        Your AI-powered assistant for assessing the safety and trustworthiness of digital content. Paste a link, email, or text to get started.
                    </p>
                </CardContent>
            </Card>
        )
      )}
    </div>
  );
}
