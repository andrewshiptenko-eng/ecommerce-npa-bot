"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  ExternalLink,
  AlertCircle,
  RefreshCw,
  FileText,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { Npa } from "@/lib/models";

function formatDate(dateString: string): string {
  const date = new Date(dateString + "T00:00:00Z");
  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function NpaCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Skeleton className="h-3.5 w-3.5 rounded-full" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="h-5 w-full mt-2" />
        <Skeleton className="h-5 w-3/4 mt-1" />
      </CardHeader>
      <CardContent className="space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-36" />
      </CardContent>
    </Card>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <Card className="py-12">
      <CardContent className="flex flex-col items-center justify-center gap-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
          <AlertCircle className="h-6 w-6 text-destructive" />
        </div>
        <div className="space-y-1">
          <p className="text-base font-medium">
            Не удалось загрузить список НПА
          </p>
          <p className="text-sm text-muted-foreground">
            Проверьте подключение к интернету и попробуйте снова
          </p>
        </div>
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Повторить попытку
        </button>
      </CardContent>
    </Card>
  );
}

function EmptyState() {
  return (
    <Card className="py-12">
      <CardContent className="flex flex-col items-center justify-center gap-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
          <FileText className="h-6 w-6 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <p className="text-base font-medium">Нет отслеженных НПА</p>
          <p className="text-sm text-muted-foreground">
            Новые нормативно-правовые акты появятся здесь после публикации
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function NpaList() {
  const [npaList, setNpaList] = useState<Npa[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  async function fetchNpa() {
    setLoading(true);
    setError(false);

    try {
      const res = await fetch("/api/npa");
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data: Npa[] = await res.json();
      setNpaList(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchNpa();
  }, []);

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      {loading && (
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
      )}

      {!loading && !error && (
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">
            Последние НПА
          </h2>
          <Badge variant="secondary" className="text-xs">
            {npaList.length}{" "}
            {npaList.length === 1
              ? "документ"
              : npaList.length >= 2 && npaList.length <= 4
                ? "документа"
                : "документов"}
          </Badge>
        </div>
      )}

      <Separator />

      {loading && (
        <div className="space-y-4">
          <NpaCardSkeleton />
          <NpaCardSkeleton />
          <NpaCardSkeleton />
        </div>
      )}

      {error && <ErrorState onRetry={fetchNpa} />}

      {!loading && !error && npaList.length === 0 && <EmptyState />}

      {!loading && !error && npaList.length > 0 && (
        <div className="space-y-4">
          {npaList.map((npa) => (
            <Link key={npa.id} href={`/npa/${npa.id}`} className="block group">
              <Card className="card-hover transition-all duration-200 group-hover:border-primary/50 group-hover:shadow-sm">
                <CardHeader>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="size-3.5" />
                    <time dateTime={npa.date}>{formatDate(npa.date)}</time>
                  </div>
                  <CardTitle className="text-base leading-snug flex items-start gap-2">
                    <span className="flex-1">{npa.title}</span>
                    <ChevronRight className="size-4 mt-1 shrink-0 text-muted-foreground transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-primary" />
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                    {npa.summary}
                  </p>
                  <a
                    href={npa.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                  >
                    <ExternalLink className="size-3.5" />
                    {npa.sourceName}
                  </a>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
