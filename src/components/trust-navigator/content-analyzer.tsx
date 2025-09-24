
"use client";

import { useEffect, useState, useRef } from "react";
import { useActionState } from "react";
import { useToast } from "@/hooks/use-toast";
import { analyzeContentAction, type AnalysisState, type AnalysisStep } from "@/app/actions";
import ContentForm from "@/components/trust-navigator/content-form";
import AnalysisResult from "@/components/trust-navigator/analysis-result";
import { Card, CardContent } from "@/components/ui/card";
import { LogoIcon } from "../icons";
import { Shield, ShieldAlert } from "lucide-react";
import AnalysisStatus from "./analysis-status";
import { readStreamableValue } from 'ai/rsc';

const initialState: AnalysisState = {
  steps: []
};

export default function ContentAnalyzer() {
  const [state, formAction, isPending] = useActionState(analyzeContentAction, initialState);
  const { toast } = useToast();
  const [localState, setLocalState] = useState<AnalysisState>(initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (isPending) {
        setLocalState({ steps: [{ name: 'Checking Blacklist', status: 'running' }] });
    }
  }, [isPending]);
  
  useEffect(() => {
    if (state.error && !isPending) {
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: state.error,
      });
      setLocalState({ error: state.error, steps: [] });
    }

    // When the server action returns the stream
    if (state.steps && 'value' in state.steps) {
        const stream = state.steps.value;
        const readStream = async () => {
             for await (const update of readStreamableValue(stream)) {
                setLocalState(prevState => ({ ...prevState, ...update }));
            }
        };
        readStream();
    }
    
    if (state.result && !isPending) {
      const finalState = { ...localState, result: state.result, webContext: state.webContext, isBlacklisted: state.isBlacklisted };
      setLocalState(finalState);

      toast({
        variant: state.result.isSafe ? "success" : "destructive",
        title: state.result.isSafe ? "Content Verified" : "Potential Risk Detected",
        description: state.result.isSafe ? "The analyzed content appears to be safe." : "Proceed with caution. See the report for details.",
        action: state.result.isSafe ? <Shield className="text-green-500" /> : <ShieldAlert className="text-white" />,
      });
    }

  }, [state, toast, isPending]);

 const handleFormSubmit = (formData: FormData) => {
    setLocalState({ steps: [] }); // Reset local state on new submission
    formAction(formData);
  };

  const showWelcome = !isPending && !localState.result && !localState.error;
  const showStatus = isPending || (localState.steps && localState.steps.length > 0 && !localState.result);

  return (
    <div className="w-full max-w-3xl space-y-8 px-4">
      <ContentForm formAction={handleFormSubmit} isPending={isPending} ref={formRef} />
      
      {showStatus && <AnalysisStatus steps={localState.steps || []} />}

      {localState.result && (
        <AnalysisResult result={localState.result} webContext={localState.webContext} isBlacklisted={localState.isBlacklisted}/>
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
