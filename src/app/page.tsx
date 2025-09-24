import Header from "@/components/layout/header";
import ContentAnalyzer from "@/components/trust-navigator/content-analyzer";
import HowItWorks from "@/components/trust-navigator/how-it-works";

export default function Home() {
  const currentYear = new Date().getFullYear();

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex flex-1 flex-col items-center justify-start p-4 pt-12 md:pt-20">
        <ContentAnalyzer />
        <div id="how-it-works" className="w-full">
            <HowItWorks />
        </div>
      </main>
      <footer className="w-full border-t bg-background/95 py-4">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>&copy; {currentYear} Trust Navigator™. All Rights Reserved. A project by the Trust Navigator Team.</p>
        </div>
      </footer>
    </div>
  );
}
