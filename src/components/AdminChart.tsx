import { useState } from "react";

export type ChartSeries = { label: string; color: string; values: number[] };

type Props = { title: string; dates: string[]; series: ChartSeries[] };

const RANGES = [7, 14];

const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("id-ID", options).format(new Date(`${date}T00:00:00`));

// Puncak skala dibulatkan ke atas ke kelipatan 4, supaya garis bantunya selalu bilangan bulat.
const scaleTop = (peak: number) => Math.max(4, Math.ceil(peak / 4) * 4);

export default function AdminChart({ title, dates, series }: Props) {
  const [range, setRange] = useState(RANGES[0]);
  const shownDates = dates.slice(-range);
  const shown = series.map((item) => ({ ...item, values: item.values.slice(-range) }));
  const top = scaleTop(Math.max(...shown.flatMap((item) => item.values)));
  const ticks = [top, top / 2, 0];

  return (
    <section className="rounded-[28px] bg-white p-5 shadow-md sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[#26384A]">{title}</h2>
        <div role="group" aria-label="Rentang waktu" className="flex gap-1 rounded-full bg-[#EAF2FF] p-1">
          {RANGES.map((days) => (
            <button
              key={days}
              type="button"
              aria-pressed={range === days}
              onClick={() => setRange(days)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8e4]/60 ${
                range === days ? "bg-[#2b86c4] text-white shadow-sm" : "text-[#1F5F8B] hover:text-[#174E76]"
              }`}
            >
              {days} hari
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        {shown.map((item) => (
          <li key={item.label} className="flex items-center gap-2 text-sm text-[#3F4E5E]">
            <span aria-hidden="true" className={`h-3 w-3 rounded-[3px] ${item.color}`} />
            {item.label}
            <strong className="tabular-nums text-[#26384A]">
              {item.values.reduce((sum, value) => sum + value, 0).toLocaleString("id-ID")}
            </strong>
          </li>
        ))}
      </ul>

      <div className="mt-2 overflow-x-auto pb-1 pt-6">
        <div className={range > 7 ? "min-w-[640px]" : "min-w-[300px]"}>
          <div className="relative ml-8 h-52">
            {ticks.map((tick) => (
              <div
                key={tick}
                aria-hidden="true"
                className="absolute inset-x-0 border-t border-[#E3E9F1]"
                style={{ bottom: `${(tick / top) * 100}%` }}
              >
                <span className="absolute -left-8 -top-2 w-6 text-right text-xs tabular-nums text-[#5B6B7B]">
                  {tick}
                </span>
              </div>
            ))}
            <ol className="relative flex h-full items-end">
              {shownDates.map((date, day) => {
                const text = `${format(date, { weekday: "long", day: "numeric", month: "long" })}: ${shown
                  .map((item) => `${item.values[day]} ${item.label.toLowerCase()}`)
                  .join(", ")}`;
                return (
                  <li
                    key={date}
                    title={text}
                    className="flex h-full flex-1 items-end justify-center gap-0.5 rounded-t-lg px-1 transition-colors hover:bg-[#EAF2FF]/60"
                  >
                    <span className="sr-only">{text}</span>
                    {shown.map((item) => {
                      const value = item.values[day];
                      return (
                        <span
                          key={item.label}
                          aria-hidden="true"
                          style={{ height: `${(value / top) * 100}%` }}
                          className={`relative max-w-6 flex-1 rounded-t ${item.color}`}
                        >
                          {value > 0 && (
                            <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-semibold tabular-nums text-[#26384A]">
                              {value}
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </li>
                );
              })}
            </ol>
          </div>
          <div aria-hidden="true" className="ml-8 mt-2 flex">
            {shownDates.map((date, day) => (
              <span
                key={date}
                className={`flex-1 text-center text-xs leading-tight ${
                  day === shownDates.length - 1 ? "font-bold text-[#26384A]" : "text-[#5B6B7B]"
                }`}
              >
                <span className="block">{format(date, { weekday: "short" })}</span>
                <span className="block tabular-nums">{format(date, { day: "numeric", month: "short" })}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <details className="mt-4">
        <summary className="w-fit cursor-pointer rounded text-sm font-semibold text-[#2b86c4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8e4]/60">
          Lihat tabel angka
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-[#3F4E5E]">
            <caption className="sr-only">{title}</caption>
            <thead className="bg-[#F4F7FB] text-[13px] text-[#4A5C70]">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">Tanggal</th>
                {shown.map((item) => (
                  <th key={item.label} scope="col" className="px-3 py-2 text-right font-semibold">
                    {item.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E9F1]">
              {shownDates
                .map((date, day) => (
                  <tr key={date}>
                    <td className="px-3 py-2">{format(date, { weekday: "short", day: "numeric", month: "short" })}</td>
                    {shown.map((item) => (
                      <td key={item.label} className="px-3 py-2 text-right tabular-nums">
                        {item.values[day]}
                      </td>
                    ))}
                  </tr>
                ))
                .reverse()}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
