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
import { HelpCircle, Link, Mail, AtSign, FileText } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";

export default function HelpDialog() {
  return (
    <Dialog>
      <TooltipProvider>
        <Tooltip>
            <TooltipTrigger asChild>
                <DialogTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="Help">
                    <HelpCircle className="h-5 w-5" />
                    </Button>
                </DialogTrigger>
            </TooltipTrigger>
            <TooltipContent>
                <p>Help</p>
            </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Help Center</DialogTitle>
          <DialogDescription>
            How to use Trust Navigator to analyze digital content.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4 text-sm text-muted-foreground">
            <p>
                Trust Navigator helps you assess the safety and trustworthiness of digital content. Select a content type, paste your content, and click "Analyze Content".
            </p>
            <ul className="space-y-3">
                <li className="flex gap-4">
                    <Link className="h-6 w-6 text-primary flex-shrink-0 mt-1"/>
                    <div>
                        <h4 className="font-semibold text-foreground">Link Analysis</h4>
                        <p>Paste any URL to check for malicious links, phishing attempts, or connections to known scam sites.</p>
                    </div>
                </li>
                <li className="flex gap-4">
                    <Mail className="h-6 w-6 text-primary flex-shrink-0 mt-1"/>
                    <div>
                        <h4 className="font-semibold text-foreground">Email Analysis</h4>
                        <p>Paste the full body of an email to detect common phishing tactics, suspicious wording, and dangerous attachments or links.</p>
                    </div>
                </li>
                 <li className="flex gap-4">
                    <AtSign className="h-6 w-6 text-primary flex-shrink-0 mt-1"/>
                    <div>
                        <h4 className="font-semibold text-foreground">Social Media Analysis</h4>
                        <p>Enter a social media handle (e.g., @username) or a profile URL. The AI will perform a deep study on the profile's activity and reputation.</p>
                    </div>
                </li>
                 <li className="flex gap-4">
                    <FileText className="h-6 w-6 text-primary flex-shrink-0 mt-1"/>
                    <div>
                        <h4 className="font-semibold text-foreground">Text Analysis</h4>
                        <p>Paste any snippet of text, like a suspicious SMS message or a comment, to check for red flags and potential scams.</p>
                    </div>
                </li>
            </ul>
            <div className="pt-4">
                <h4 className="font-semibold text-foreground mb-2">Understanding the Results</h4>
                <p>You will get a Trust Score (0-100), a final verdict (Safe or Potential Risk), and a summary explaining the key findings to help you make an informed decision.</p>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
