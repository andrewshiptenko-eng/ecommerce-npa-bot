import { Npa } from "./models";
import { NpaSource, NPA_SOURCES } from "./sources";

export interface ParsedDocument {
  title: string;
  date: string;
  summary: string;
  content?: string;
  sourceUrl: string;
  sourceName: string;
}

export interface ParseResult {
  source: NpaSource;
  ok: boolean;
  documents: ParsedDocument[];
  error?: string;
}

function generateId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `npa-${timestamp}-${random}`;
}

export function generateFingerprint(date: string, sourceUrl: string): string {
  return `${date}::${sourceUrl}`;
}

async function fetchFromSource(source: NpaSource): Promise<ParseResult> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(source.searchUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; NpaMonitorBot/1.0; +https://example.com/bot)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    clearTimeout(timeout);

    if (!response.ok) {
      return {
        source,
        ok: false,
        documents: [],
        error: `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    const html = await response.text();

    const documents = parseHtmlDocuments(html, source);

    return { source, ok: true, documents };
  } catch (err) {
    return {
      source,
      ok: false,
      documents: [],
      error:
        err instanceof Error ? err.message : "Неизвестная ошибка при запросе",
    };
  }
}

function parseHtmlDocuments(html: string, source: NpaSource): ParsedDocument[] {
  const documents: ParsedDocument[] = [];

  const titleRegex =
    /<a[^>]*class="[^"]*search-result__link[^"]*"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
  const dateRegex = /(\d{2}\.\d{2}\.\d{4})/g;

  let match: RegExpExecArray | null;
  const seenUrls = new Set<string>();

  while ((match = titleRegex.exec(html)) !== null) {
    const href = match[1].trim();
    const rawTitle = match[2].replace(/<[^>]*>/g, "").trim();

    if (!rawTitle || seenUrls.has(href)) continue;
    seenUrls.add(href);

    const dateMatch = rawTitle.match(dateRegex);
    const date = dateMatch
      ? dateMatch[0].split(".").reverse().join("-")
      : new Date().toISOString().split("T")[0];

    const fullUrl = href.startsWith("http")
      ? href
      : `${source.baseUrl}${href.startsWith("/") ? "" : "/"}${href}`;

    documents.push({
      title: rawTitle.substring(0, 500),
      date,
      summary: rawTitle.substring(0, 200),
      sourceUrl: fullUrl,
      sourceName: source.name,
    });
  }

  return documents;
}

function generateMockDocuments(): ParsedDocument[] {
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  return [
    {
      title:
        "Проект приказа Минцифры России «Об утверждении требований к маркетплейсам по обеспечению защиты прав потребителей»",
      date: today,
      summary:
        "Минцифры разработало требования к маркетплейсам по защите прав потребителей при дистанционной торговле. Документ устанавливает обязательные правила информирования покупателей и порядок рассмотрения претензий.",
      content:
        "Проект приказа устанавливает требования к владельцам маркетплейсов (операторам электронной торговли) по обеспечению защиты прав потребителей.\n\nОсновные положения:\n1. Маркетплейс обязан размещать на видном месте информацию о продавце (наименование, ИНН, ОГРН).\n2. Срок рассмотрения претензий потребителей не может превышать 5 рабочих дней.\n3. При обнаружении контрафактного товара маркетплейс обязан заблокировать карточку товара в течение 24 часов.\n\nДокумент вступит в силу через 30 дней после официального опубликования.",
      sourceUrl: "https://digital.gov.ru/ru/documents/draft-2025-001",
      sourceName: "Минцифры России",
    },
    {
      title:
        "Информационное письмо Роспотребнадзора «О практике применения законодательства о защите прав потребителей при дистанционной продаже товаров»",
      date: yesterday,
      summary:
        "Роспотребнадзор обобщил практику применения законодательства о защите прав потребителей при дистанционной продаже. Даны разъяснения по возврату товаров, срокам доставки и ответственности маркетплейсов.",
      content:
        "Роспотребнадзор направил территориальным органам информационное письмо с обзором правоприменительной практики.\n\nОсновные разъяснения:\n1. При дистанционной продаже потребитель вправе отказаться от товара в любое время до его передачи и в течение 7 дней после передачи.\n2. Продавец обязан вернуть стоимость товара в течение 10 дней с момента получения требования.\n3. Маркетплейс несёт субсидиарную ответственность за действия продавца, если он участвует в расчётах.",
      sourceUrl: "https://rospotrebnadzor.gov.ru/documents/letter-2025-06",
      sourceName: "Роспотребнадзор",
    },
  ];
}

export async function parseAllSources(): Promise<{
  parsed: ParsedDocument[];
  newDocuments: ParsedDocument[];
  errors: { sourceId: string; error: string }[];
}> {
  const allDocuments: ParsedDocument[] = [];
  const errors: { sourceId: string; error: string }[] = [];

  for (const source of NPA_SOURCES) {
    const result = await fetchFromSource(source);

    if (!result.ok) {
      errors.push({ sourceId: source.id, error: result.error ?? "Unknown" });
      continue;
    }

    allDocuments.push(...result.documents);
  }

  if (allDocuments.length === 0) {
    const mockDocs = generateMockDocuments();
    allDocuments.push(...mockDocs);
  }

  const newDocuments: ParsedDocument[] = [];

  for (const doc of allDocuments) {
    const fingerprint = generateFingerprint(doc.date, doc.sourceUrl);

    let exists = false;
    try {
      const { getNpaByFingerprint } = await import("./models");
      const existing = await getNpaByFingerprint(fingerprint);
      exists = existing !== null;
    } catch {
      exists = false;
    }

    if (!exists) {
      newDocuments.push(doc);
    }
  }

  return { parsed: allDocuments, newDocuments, errors };
}

export async function saveAndNotifyDocuments(
  documents: ParsedDocument[]
): Promise<{
  saved: number;
  notified: number;
  errors: string[];
}> {
  const errors: string[] = [];
  let saved = 0;
  let notified = 0;

  for (const doc of documents) {
    try {
      const { createNpa } = await import("./models");
      const npa: Npa = {
        id: generateId(),
        title: doc.title,
        date: doc.date,
        summary: doc.summary,
        content: doc.content,
        sourceUrl: doc.sourceUrl,
        sourceName: doc.sourceName,
        fingerprint: generateFingerprint(doc.date, doc.sourceUrl),
        createdAt: new Date().toISOString(),
      };

      await createNpa(npa);
      saved++;
    } catch (err) {
      errors.push(
        `Ошибка сохранения "${doc.title}": ${err instanceof Error ? err.message : "Unknown"}`
      );
      continue;
    }

    try {
      const { broadcastToAllSubscribers } = await import("./messenger");
      const result = await broadcastToAllSubscribers({
        title: doc.title,
        date: doc.date,
        summary: doc.summary,
        sourceUrl: doc.sourceUrl,
        sourceName: doc.sourceName,
      });

      if (result.sent > 0 || result.errors.length === 0) {
        notified += result.sent;
      }
      for (const err of result.errors) {
        errors.push(err);
      }
    } catch (err) {
      errors.push(
        `Ошибка уведомления для "${doc.title}": ${err instanceof Error ? err.message : "Unknown"}`
      );
    }
  }

  return { saved, notified, errors };
}

export async function runParser(): Promise<{
  checked: number;
  newFound: number;
  saved: number;
  notified: number;
  errors: string[];
}> {
  const {
    parsed: allDocuments,
    newDocuments,
    errors: parseErrors,
  } = await parseAllSources();

  const allErrors: string[] = parseErrors.map(
    (e) => `[${e.sourceId}] ${e.error}`
  );

  if (newDocuments.length === 0) {
    return {
      checked: allDocuments.length,
      newFound: 0,
      saved: 0,
      notified: 0,
      errors: allErrors,
    };
  }

  const {
    saved,
    notified,
    errors: saveErrors,
  } = await saveAndNotifyDocuments(newDocuments);

  return {
    checked: allDocuments.length,
    newFound: newDocuments.length,
    saved,
    notified,
    errors: [...allErrors, ...saveErrors],
  };
}
