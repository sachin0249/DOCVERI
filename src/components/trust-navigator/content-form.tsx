"use client";

import { useState, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, Mail, AtSign, FileText, Loader2, Wand2 } from "lucide-react";
import { Label } from "../ui/label";
import { cn } from "@/lib/utils";

interface ContentFormProps {
  formAction: (payload: FormData) => void;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} size="lg" className="w-full sm:w-auto">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        <>
            <Wand2 className="mr-2"/>
            Analyze Content
        </>
      )}
    </Button>
  );
}

export default function ContentForm({ formAction }: ContentFormProps) {
  const [activeTab, setActiveTab] = useState("link");
  const [isSwitching, setIsSwitching] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);


  const placeholders: { [key: string]: string } = {
    link: "e.g., https://example.com/some-page",
    email: "e.g., Paste the full email content here, including headers if possible.",
    social: "e.g., @someuser or https://twitter.com/some_profile",
    text: "e.g., 'Congratulations! You\\'ve won a special prize...'"
  }
  
  const handleTabChange = (value: string) => {
    setIsSwitching(true);
    setActiveTab(value);
    // Reset form content when switching tabs
    if (textareaRef.current) {
        textareaRef.current.value = "";
    }
    setTimeout(() => {
        setIsSwitching(false);
    }, 500); // Duration of the animation
  }

  return (
    <form action={formAction} ref={formRef}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">Analyze Digital Content</CardTitle>
          <CardDescription className="text-md text-muted-foreground">
            Enter a URL, email, social media profile, or text to check its safety.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="sr-only">Content Type</Label>
            <input type="hidden" name="contentType" value={activeTab} />
            <Tabs 
              defaultValue="link" 
              className="w-full"
              onValueChange={handleTabChange}
              value={activeTab}
            >
              <TabsList className="grid w-full grid-cols-4 h-12">
                <TabsTrigger value="link" className="text-sm gap-2"><Link className="h-5 w-5"/> <span className="hidden sm:inline">Link</span></TabsTrigger>
                <TabsTrigger value="email" className="text-sm gap-2"><Mail className="h-5 w-5"/> <span className="hidden sm:inline">Email</span></TabsTrigger>
                <TabsTrigger value="social" className="text-sm gap-2"><AtSign className="h-5 w-5"/> <span className="hidden sm:inline">Social</span></TabsTrigger>
                <TabsTrigger value="text" className="text-sm gap-2"><FileText className="h-5 w-5"/> <span className="hidden sm:inline">Text</span></TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="space-y-2">
            <Label htmlFor="content-input" className="sr-only">Content</Label>
            <Textarea
              ref={textareaRef}
              id="content-input"
              key={activeTab} // Force re-render on tab change to trigger animation
              name="content"
              placeholder={placeholders[activeTab]}
              className={cn(
                "min-h-[150px] resize-y text-base",
                "fade-in" // Apply animation class
              )}
              required
              minLength={1}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-center">
          <SubmitButton />
        </CardFooter>
      </Card>
    </form>
  );
}
