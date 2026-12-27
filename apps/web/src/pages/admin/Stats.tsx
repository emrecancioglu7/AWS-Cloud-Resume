import { useEffect, useMemo, useState, type ReactNode } from "react";
import { apiFetch } from "../../auth/api";
import { useAuth } from "../../auth/AuthContext";
import { SECTIONS, type StatEvent, type StatSection, type StatSource } from "../../lib/stats";
import { focusRing } from "../../styles/focusRing";
import { AdminLayout } from "./AdminLayout";
import { pageTitle } from "./pageTitle";
import { Skeleton } from "./Skeleton";

/** Answer of GET /stats */
export type StatsData = {
  from: string;
  to: string;
  /** Day of the first record */
  since: string;
  /** The period of the same length before this one */
  previous: { from: string; visits: number; views: number; contact: number; pdf: number };
  /** Home page: how often it was opened ("home") and how often each section was reached */
  sections: Partial<Record<StatSection | "home", number>>;
  days: { date: string; visits: number; views: number }[];
  pages: { path: string; count: number }[];
  sources: { source: StatSource; count: number }[];
  clicks: { event: Exclude<StatEvent, "view">; path: string; count: number }[];
};

const PERIODS = [
  { days: 7, label: "7 gün" },
  { days: 30, label: "30 gün" },
  { days: 90, label: "90 gün" },
  { days: 365, label: "1 yıl" },
];

const SOURCE_NAMES: Record<StatSource, string> = {
  google: "Google",
  bing: "Bing",
  search: "Diğer arama motorları",
  linkedin: "LinkedIn",
  github: "GitHub",
  ai: "Yapay zeka asistanları",
  other: "Diğer siteler",
  direct: "Doğrudan veya bilinmiyor",
};

const CLICK_NAMES: Record<StatsData["clicks"][number]["event"], string> = { contact: "E-posta", pdf: "Özgeçmiş PDF'i", linkedin: "LinkedIn" };

const SECTION_NAMES: Record<StatSection, string> = {
  about: "Hakkımda",
  approach: "Yaklaşım",
  layers: "Katmanlar",
  platform: "Platform",
  security: "Güvenlik",
  skills: "Yetkinlikler",
  resume: "Özgeçmiş",
  services: "Hizmetler",
  faq: "Sık sorulan sorular",
  contact: "İletişim",
};

const number = new Intl.NumberFormat("tr-TR");
const dayName = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const DAY_MS = 86_400_000;
const SMALL = 10;

type Bar = { label: string; visits: number; views: number };

/** One bar per day, also for days without visits; weeks when a year is shown */
export function toBars({ from, to, days }: Pick<StatsData, "from" | "to" | "days">): Bar[] {
  const byDate = new Map(days.map((day) => [day.date, day]));
  const all = [];
  for (let time = Date.parse(from); time <= Date.parse(to); time += DAY_MS) {
    const date = new Date(time);
    const day = byDate.get(date.toISOString().slice(0, 10));
    all.push({ label: dayName.format(date), visits: day?.visits ?? 0, views: day?.views ?? 0 });
  }
  const size = all.length > 100 ? 7 : 1;
  const bars: Bar[] = [];
  for (let i = 0; i < all.length; i += size) {
    const part = all.slice(i, i + size);
    bars.push({
      label: part.length > 1 ? `${part[0].label} – ${part.at(-1)!.label}` : part[0].label,
      visits: part.reduce((sum, day) => sum + day.visits, 0),
      views: part.reduce((sum, day) => sum + day.views, 0),
    });
  }
  return bars;
}

const sum = (items: readonly { count: number }[]) => items.reduce((total, { count }) => total + count, 0);

function Card({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-2xl border border-(--color-border) bg-(--color-surface) p-5">
      <h2 className="font-heading font-semibold">{title}</h2>
      {note && <p className="mt-1 text-xs text-(--color-text-muted)">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** "%20 artış (önceki dönem: 50)"; no percentage for very small numbers, where one click would be a big change */
export function changeText(value: number, previous: number) {
  const before = `önceki dönem: ${number.format(previous)}`;
  if (previous < SMALL) return before;
  const percent = Math.round((value / previous - 1) * 100);
  if (percent === 0) return `Değişmedi (${before})`;
  return `%${number.format(Math.abs(percent))} ${percent > 0 ? "artış" : "düşüş"} (${before})`;
}

function Tile({ label, value, previous }: { label: string; value: number; previous?: number }) {
  return (
    <div className="rounded-2xl border border-(--color-border) bg-(--color-surface) p-4">
      <dt className="text-xs text-(--color-text-muted)">{label}</dt>
      <dd className="mt-1 font-heading text-2xl font-semibold">{number.format(value)}</dd>
      {previous !== undefined && <dd className="mt-1 text-xs text-(--color-text-muted) first-letter:uppercase">{changeText(value, previous)}</dd>}
    </div>
  );
}

function VisitChart({ bars }: { bars: Bar[] }) {
  const [pointed, setPointed] = useState<number | null>(null);
  const max = Math.max(...bars.map(({ visits }) => visits), 1);
  const shown = pointed === null ? null : bars[pointed];
  return (
    <>
      <p className="mb-2 min-h-5 text-sm text-(--color-text-muted)">
        {shown ? (
          <>
            {shown.label}: <strong className="text-(--color-text)">{number.format(shown.visits)} ziyaret</strong>, {number.format(shown.views)} sayfa
          </>
        ) : (
          `En yüksek: ${number.format(Math.max(...bars.map(({ visits }) => visits), 0))} ziyaret`
        )}
      </p>
      {/* For screen readers the same numbers are in the table below */}
      <div aria-hidden="true" className="flex h-40 items-stretch border-b border-(--color-border)" onPointerLeave={() => setPointed(null)}>
        {bars.map((bar, i) => (
          <div key={bar.label} data-bar className="flex min-w-0 flex-1 items-end px-px" onPointerEnter={() => setPointed(i)} onPointerDown={() => setPointed(i)}>
            <div
              className={`mx-auto w-full max-w-6 rounded-t bg-(--color-accent) ${pointed === null || pointed === i ? "" : "opacity-50"}`}
              style={{ height: bar.visits ? `max(3px, ${(bar.visits / max) * 100}%)` : 0 }}
            />
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1.5 flex justify-between text-xs text-(--color-text-muted)">
        <span>{bars[0]?.label.split(" – ")[0]}</span>
        <span>{bars.at(-1)?.label.split(" – ").at(-1)}</span>
      </div>
      <details className="mt-3 text-sm">
        <summary className={`w-fit cursor-pointer rounded text-(--color-text-muted) hover:text-(--color-text) ${focusRing}`}>Tablo olarak göster</summary>
        <div tabIndex={0} role="region" aria-label="Ziyaret tablosu" className={`mt-2 max-h-64 overflow-y-auto rounded ${focusRing}`}>
          <table className="w-full text-left tabular-nums">
            <thead className="text-xs text-(--color-text-muted)">
              <tr>
                <th scope="col" className="py-1 font-medium">Tarih</th>
                <th scope="col" className="py-1 text-right font-medium">Ziyaret</th>
                <th scope="col" className="py-1 pr-2 text-right font-medium">Sayfa</th>
              </tr>
            </thead>
            <tbody>
              {[...bars].reverse().map((bar) => (
                <tr key={bar.label} className="border-t border-(--color-border)">
                  <th scope="row" className="py-1 font-normal">{bar.label}</th>
                  <td className="py-1 text-right">{number.format(bar.visits)}</td>
                  <td className="py-1 pr-2 text-right">{number.format(bar.views)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}

function SectionReach({ sections }: { sections: StatsData["sections"] }) {
  const opened = sections.home ?? 0;
  if (opened === 0) return <p className="text-sm text-(--color-text-muted)">Bu dönemde kayıt yok.</p>;
  return (
    <ol className="space-y-2.5">
      {SECTIONS.map((section) => {
        const count = sections[section] ?? 0;
        const percent = Math.min(Math.round((count / opened) * 100), 100);
        return (
          <li key={section} className="grid grid-cols-[minmax(0,8.5rem)_1fr_auto] items-center gap-3 text-sm">
            <span>{SECTION_NAMES[section]}</span>
            <span aria-hidden="true" className="h-2 rounded-full bg-(--color-surface-2)">
              <span className="block h-full rounded-full bg-(--color-accent)" style={{ width: `${percent}%` }} />
            </span>
            <span className="min-w-20 text-right tabular-nums">
              <strong className="font-semibold">%{percent}</strong> <span className="text-(--color-text-muted)">({number.format(count)})</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Ranking({ rows, empty }: { rows: { key: string; name: string; detail?: string; count: number }[]; empty: string }) {
  const [showAll, setShowAll] = useState(false);
  const max = Math.max(...rows.map(({ count }) => count), 1);
  if (rows.length === 0) return <p className="text-sm text-(--color-text-muted)">{empty}</p>;
  return (
    <>
      <ol className="space-y-3">
        {(showAll ? rows : rows.slice(0, 8)).map(({ key, name, detail, count }) => (
          <li key={key}>
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span className="min-w-0">
                {name}
                {detail && <span className="block text-xs break-all text-(--color-text-muted)">{detail}</span>}
              </span>
              <span className="font-semibold tabular-nums">{number.format(count)}</span>
            </div>
            <div aria-hidden="true" className="mt-1.5 h-1.5 rounded-full bg-(--color-surface-2)">
              <div className="h-full rounded-full bg-(--color-accent)" style={{ width: `${(count / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ol>
      {rows.length > 8 && (
        <button onClick={() => setShowAll((v) => !v)} className={`mt-4 min-h-11 cursor-pointer rounded text-sm font-medium text-(--color-accent) ${focusRing}`}>
          {showAll ? "Daha az göster" : `Tümünü göster (${rows.length})`}
        </button>
      )}
    </>
  );
}

export function Stats() {
  const { getIdToken } = useAuth();
  const [days, setDays] = useState(30);
  const [data, setData] = useState<StatsData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    setError(null);
    apiFetch<StatsData>(getIdToken, `/stats?days=${days}`)
      .then((answer) => isCurrent && setData(answer))
      .catch((e: Error) => isCurrent && setError(e.message));
    return () => {
      isCurrent = false;
    };
    // getIdToken is a new function on every render of the provider
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days, attempt]);

  // Until the whole previous period has been recorded, a comparison would only show that counting began
  const previous = data?.previous && data.since <= data.previous.from ? data.previous : undefined;
  const comparedFrom = data?.previous && !previous ? fullDate.format(Date.parse(data.since) + Date.parse(data.to) - Date.parse(data.previous.from)) : null;

  const bars = useMemo(() => (data ? toBars(data) : []), [data]);

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-2xl font-semibold">Site istatistikleri</h1>
        <div role="group" aria-label="Dönem" className="flex gap-1 rounded-xl border border-(--color-border) bg-(--color-surface) p-1">
          {PERIODS.map((period) => (
            <button
              key={period.days}
              aria-pressed={days === period.days}
              onClick={() => setDays(period.days)}
              className={`min-h-9 cursor-pointer rounded-lg px-3 text-sm font-medium ${focusRing} ${days === period.days ? "bg-(--color-accent-soft) text-(--color-accent)" : "text-(--color-text-muted) hover:text-(--color-text)"}`}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-(--color-border) bg-(--color-surface) p-4 text-sm">
          <span>İstatistikler alınamadı: {error}</span>
          <button onClick={() => setAttempt((n) => n + 1)} className={`min-h-9 cursor-pointer rounded font-medium text-(--color-accent) ${focusRing}`}>
            Yeniden dene
          </button>
        </div>
      )}

      {!data && !error && (
        <div role="status" aria-label="Yükleniyor" className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-60 w-full" />
        </div>
      )}

      {data && !error && (
        <div className="space-y-4">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Tile label="Ziyaret" value={sum(data.sources)} previous={previous?.visits} />
            <Tile label="Görüntülenen sayfa" value={sum(data.pages)} previous={previous?.views} />
            <Tile label="E-posta tıklaması" value={sum(data.clicks.filter(({ event }) => event === "contact"))} previous={previous?.contact} />
            <Tile label="PDF tıklaması" value={sum(data.clicks.filter(({ event }) => event === "pdf"))} previous={previous?.pdf} />
          </dl>
          {comparedFrom && <p className="text-xs text-(--color-text-muted)">Bu dönem için önceki dönemle karşılaştırma {comparedFrom} tarihinde başlar; o güne kadar yeterli geçmiş kayıt yok.</p>}
          <Card title={bars.length < 60 && days === 365 ? "Haftalık ziyaret" : "Günlük ziyaret"}>
            <VisitChart key={days} bars={bars} />
          </Card>
          <Card title="Ana sayfada nereye kadar okunuyor?" note={`Ana sayfanın ${number.format(data.sections?.home ?? 0)} açılışında her bölüme ulaşanların payı. En az bir saniye ekranda kalan bölümler sayılır.`}>
            <SectionReach sections={data.sections ?? {}} />
          </Card>
          <div className="grid items-start gap-4 md:grid-cols-2">
            <Card title="En çok okunan sayfalar">
              <Ranking empty="Bu dönemde kayıt yok." rows={data.pages.map(({ path, count }) => ({ key: path, name: pageTitle(path), detail: path, count }))} />
            </Card>
            <div className="space-y-4">
              <Card title="Ziyaretçiler nereden geliyor?">
                <Ranking empty="Bu dönemde kayıt yok." rows={data.sources.map(({ source, count }) => ({ key: source, name: SOURCE_NAMES[source] ?? source, count }))} />
              </Card>
              <Card title="Hangi sayfada neye tıklanıyor?" note="E-posta tıklaması, e-postanın gönderildiği anlamına gelmez.">
                <Ranking
                  empty="Bu dönemde tıklama yok."
                  rows={data.clicks.map(({ event, path, count }) => ({ key: event + path, name: CLICK_NAMES[event] ?? event, detail: pageTitle(path), count }))}
                />
              </Card>
            </div>
          </div>
          <p className="text-xs text-(--color-text-muted)">
            Yalnızca günlük toplamlar tutulur; çerez veya kişisel veri yoktur. Bu panele girdiğiniz tarayıcı sayılmaz. İzlenmek istemediğini belirten tarayıcılar da sayılmadığı için gerçek sayılar biraz daha yüksektir.
          </p>
        </div>
      )}
    </AdminLayout>
  );
}
