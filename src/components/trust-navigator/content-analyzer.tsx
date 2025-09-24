
"use client";

import { useEffect, useRef } from "react";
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
  const [state, formAction, isPending] = useActionState(analyzeContentAction, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  
  useEffect(() => {
    if (state.error && !isPending) {
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: state.error,
      });
    }
    
    if (state.result && !isPending) {
      toast({
        variant: state.result.isSafe ? "success" : "destructive",
        title: state.result.isSafe ? "Content Verified" : "Potential Risk Detected",
        description: state.result.isSafe ? "The analyzed content appears to be safe." : "Proceed with caution. See the report for details.",
        action: state.result.isSafe ? <Shield className="text-green-500" /> : <ShieldAlert className="text-white" />,
      });
    }

  }, [state, toast, isPending]);

 const handleFormSubmit = (formData: FormData) => {
    formAction(formData);
  };

  const showWelcome = !isPending && !state.result && !state.error;

  return (
    <div className="w-full max-w-3xl space-y-8 px-4">
      <ContentForm formAction={handleFormSubmit} isPending={isPending} ref={formRef} />
      
      {state.result && (
        <AnalysisResult result={state.result} webContext={state.webContext} isBlacklisted={state.isBlacklisted}/>
      )}
      
      {showWelcome && (
        <Card className="w-full fade-in border-dashed">
          <CardContent className="flex flex-col items-center justify-center p-10 text-center">
            <LogoIcon className="h-16 w-16 text-muted-foreground/30 mb-6" />
            <h3 className="text-xl font-medium text-muted-foreground">Welcome to Trust Navigator</h3>
            <p className="text-sm text-muted-foreground/80 max-w-md mx-auto">
              Your AI-powered assistant for assessing the safety and trustworthiness of digital content. Paste a link, email, or text to get started.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
