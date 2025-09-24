import { LogoIcon } from "@/components/icons";

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
      <div className="flex items-center gap-2">
        <LogoIcon className="h-6 w-6 text-primary" />
        <h1 className="font-headline text-lg font-semibold text-foreground">
          Trust Navigator
        </h1>
      </div>
    </header>
  );
}
