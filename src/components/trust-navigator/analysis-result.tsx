"use client";

import { type AnalyzeContentFromPromptOutput } from "@/ai/flows/analyze-content-from-prompt";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Shield, ShieldAlert, FileText, Globe } from "lucide-react";
import TrustScoreGauge from "./trust-score-gauge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";

interface AnalysisResultProps {
  result: AnalyzeContentFromPromptOutput & { originalContent: string };
  webContext?: string[];
  isBlacklisted?: boolean;
}

export default function AnalysisResult({ result, webContext, isBlacklisted }: AnalysisResultProps) {
  const { isSafe, trustScore, summary, originalContent } = result;

  const downloadJson = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify({ ...result, webContext, isBlacklisted }, null, 2)
    )}`;
    const link = document.createElement("a");
    link.href = jsonString;
    const date = new Date().toISOString().split('T')[0];
    link.download = `trust-navigator-analysis-${date}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card className="w-full fade-in">
      <CardHeader>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
                <CardTitle className="text-2xl font-bold">Analysis Complete</CardTitle>
                <CardDescription>Review the safety and trustworthiness assessment below.</CardDescription>
            </div>
            <Badge variant={isSafe ? "default" : "destructive"} className="flex gap-2 items-center text-base py-1.5 px-4">
                {isSafe ? <Shield size={18} /> : <ShieldAlert size={18} />}
                <span>{isSafe ? "Safe Content" : "Potential Risk"}</span>
            </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-1 flex flex-col items-center justify-center p-4 rounded-lg">
                <TrustScoreGauge score={trustScore} />
            </div>
            <div className="md:col-span-2 space-y-4">
                <div>
                    <h3 className="font-semibold text-lg mb-2 flex items-center gap-2"><FileText size={20}/> Summary</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{summary}</p>
                </div>
            </div>
        </div>
         <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="original-content">
            <AccordionTrigger className="text-base font-semibold">Original Content</AccordionTrigger>
            <AccordionContent>
              <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md max-h-40 overflow-y-auto font-mono text-xs">
                {originalContent}
              </p>
            </AccordionContent>
          </AccordionItem>
          {webContext && webContext.length > 0 && (
            <AccordionItem value="web-context">
                <AccordionTrigger className="text-base font-semibold">
                    <div className="flex items-center gap-2">
                        <Globe size={18} /> Web Context
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                        {webContext.slice(0,5).map((item, index) => (
                            <li key={index} className="p-2 bg-muted rounded-md text-xs">{item}</li>
                        ))}
                    </ul>
                </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button onClick={downloadJson} variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Download Full Report
        </Button>
      </CardFooter>
    </Card>
  );
}
