import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, ShieldCheck, Bot, BarChart3 } from "lucide-react";

export const steps = [
  {
    icon: <Search className="h-8 w-8 text-primary" />,
    title: "1. Content Submission",
    description:
      "You provide a piece of digital content, such as a URL, email text, social media handle, or any text snippet that you want to be analyzed.",
  },
  {
    icon: <ShieldCheck className="h-8 w-8 text-primary" />,
    title: "2. Blacklist & Web Scan",
    description:
      "The system first checks the content against a curated blacklist of known malicious domains and keywords. Simultaneously, it scours the web for any relevant context, reports, or discussions related to your query.",
  },
  {
    icon: <Bot className="h-8 w-8 text-primary" />,
    title: "3. Advanced AI Analysis",
    description:
      "The submitted content, along with the results from the blacklist and web scans, is passed to our advanced AI model. The AI performs a deep analysis, looking for red flags, suspicious patterns, and platform-specific risks.",
  },
  {
    icon: <BarChart3 className="h-8 w-8 text-primary" />,
    title: "4. Comprehensive Report",
    description:
      "You receive a detailed report including a trust score, a clear safety verdict (Safe or Potential Risk), and a concise summary of the findings, empowering you to make an informed decision.",
  },
];

export default function HowItWorks() {
  return (
    <div className="w-full max-w-5xl py-12 md:py-20 px-4">
      <Card className="w-full">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">How It Works</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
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
        </CardContent>
      </Card>
    </div>
  );
}
