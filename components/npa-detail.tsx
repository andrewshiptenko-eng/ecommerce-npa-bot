"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  AlertCircle,
  RefreshCw,
  FileText,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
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

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-8">
      <Skeleton className="h-5 w-32" />
      <div className="space-y-4">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-3/4" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24">
      <Card className="py-12">
        <CardContent className="flex flex-col items-center justify-center gap-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
            <AlertCircle className="h-6 w-6 text-destructive" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-medium">
              Не удалось загрузить документ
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
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Вернуться к списку
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

function NotFoundState() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24">
      <Card className="py-12">
        <CardContent className="flex flex-col items-center justify-center gap-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <FileText className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-medium">Документ не найден</p>
            <p className="text-sm text-muted-foreground">
              НПА с указанным идентификатором не существует
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Вернуться к списку
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

export default function NpaDetail() {
  const params = useParams();
  const [npa, setNpa] = useState<Npa | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const fetchNpa = useCallback(async () => {
    setLoading(true);
    setError(false);
    setNotFound(false);

    try {
      const res = await fetch(`/api/npa/${params.id}`);
      if (res.status === 404) {
        setNotFound(true);
        return;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data: Npa = await res.json();
      setNpa(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    fetchNpa();
  }, [fetchNpa]);

  if (loading) return <DetailSkeleton />;
  if (error) return <ErrorState onRetry={fetchNpa} />;
  if (notFound || !npa) return <NotFoundState />;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <article className="mx-auto max-w-3xl px-4 py-12 space-y-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-4" />К списку НПА
        </Link>

        <header className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="size-4" />
            <time dateTime={npa.date}>{formatDate(npa.date)}</time>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {npa.title}
          </h1>
        </header>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {npa.summary}
          </p>
        </div>

        <hr className="border-t" />

        <div className="prose prose-sm max-w-none dark:prose-invert">
          {npa.content?.split("\n").map((paragraph, i) => {
            const trimmed = paragraph.trim();
            if (!trimmed) return null;
            const isBullet =
              trimmed.startsWith("— ") || trimmed.startsWith("- ");
            if (isBullet) {
              return (
                <li key={i} className="text-sm leading-relaxed ml-4">
                  {trimmed.replace(/^—\s/, "").replace(/^-\s/, "")}
                </li>
              );
            }
            if (trimmed.endsWith(":") || /^\d+\./.test(trimmed)) {
              return (
                <p
                  key={i}
                  className="text-sm font-medium leading-relaxed mt-4 first:mt-0"
                >
                  {trimmed}
                </p>
              );
            }
            return (
              <p key={i} className="text-sm leading-relaxed">
                {trimmed}
              </p>
            );
          })}
        </div>

        <hr className="border-t" />

        <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-lg border bg-muted/30 p-4">
          <div className="flex-1 space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Источник
            </p>
            <p className="text-sm">{npa.sourceName}</p>
          </div>
          <a
            href={npa.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline shrink-0"
          >
            <ExternalLink className="size-3.5" />
            Открыть источник
          </a>
        </div>
      </article>
    </div>
  );
}
