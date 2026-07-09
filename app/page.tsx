import { FileText } from "lucide-react";
import NpaList from "@/components/npa-list";

export default function HomePage() {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <section className="gradient-hero-vibrant pattern-grid px-4 py-16 sm:py-24">
        <div className="mx-auto max-w-3xl text-center space-y-6">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <FileText className="size-6 text-primary" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Мониторинг НПА
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Отслеживание новых нормативно-правовых актов в сфере регулирования
            электронной торговли в России. Своевременные уведомления о законах,
            постановлениях, приказах и письмах ведомств.
          </p>
        </div>
      </section>

      <NpaList />
    </div>
  );
}
