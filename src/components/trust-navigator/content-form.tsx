"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link2, Mail, Users, FileText, Loader2 } from "lucide-react";
import { Label } from "../ui/label";

interface ContentFormProps {
  formAction: (payload: FormData) => void;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        "Analyze Content"
      )}
    </Button>
  );
}

export default function ContentForm({ formAction }: ContentFormProps) {
  return (
    <form action={formAction}>
      <Card>
        <CardHeader>
          <CardTitle>Content Analysis</CardTitle>
          <CardDescription>
            Enter a URL, email, social media profile, or text snippet to analyze its safety and trustworthiness.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Content Type</Label>
            <Tabs defaultValue="link" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="link"><Link2 className="h-4 w-4 sm:mr-2"/> <span className="hidden sm:inline">Link</span></TabsTrigger>
                <TabsTrigger value="email"><Mail className="h-4 w-4 sm:mr-2"/> <span className="hidden sm:inline">Email</span></TabsTrigger>
                <TabsTrigger value="social"><Users className="h-4 w-4 sm:mr-2"/> <span className="hidden sm:inline">Social</span></TabsTrigger>
                <TabsTrigger value="text"><FileText className="h-4 w-4 sm:mr-2"/> <span className="hidden sm:inline">Text</span></TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="space-y-2">
            <Label htmlFor="content-input">Content</Label>
            <Textarea
              id="content-input"
              name="content"
              placeholder="e.g., https://example.com"
              className="min-h-[120px] resize-y"
              required
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <SubmitButton />
        </CardFooter>
      </Card>
    </form>
  );
}
