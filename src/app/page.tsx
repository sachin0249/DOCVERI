import Header from "@/components/layout/header";
import ContentAnalyzer from "@/components/trust-navigator/content-analyzer";

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex flex-1 flex-col items-center justify-start p-4 pt-12 md:pt-20">
        <ContentAnalyzer />
      </main>
    </div>
  );
}
