"use client";

import { Button } from "@/components/ui/button";
import type { DaySummary } from "@/lib/game/day";

export function ResultScreen({
  taste,
  summary,
  onRestart,
  onNextDay,
  final = false,
  day = 1,
  totalMoney = summary.money,
}: {
  taste: number;
  summary: DaySummary;
  onRestart: () => void;
  onNextDay?: () => void;
  /** 마지막 날이면 다음 날 대신 최종 결과로 넘어간다. */
  final?: boolean;
  day?: number;
  totalMoney?: number;
}) {
  const delta = summary.reputationTo - summary.reputationFrom;
  const rows: [string, string, string?][] = [
    ["번 돈", `+${summary.money.toLocaleString("ko-KR")}원`, "text-(--gx-green)"],
    ["전달 성공", `${summary.served}명`],
    ["놓친 손님", `${summary.missed}명`],
    ["주문 실수", `${summary.mistakes}회`],
    ["보유 금액", `${totalMoney.toLocaleString("ko-KR")}원`],
  ];

  return (
    <section className="flex flex-col gap-3" aria-labelledby="result-title">
      <div className="gx-panel flex justify-between gap-2 px-2.5 py-2 text-[13px] font-bold">
        <span>🌙 {day}일차 마감</span>
        <span>
          맛 <b className="text-(--gx-gold-text)">{taste}%</b>
        </span>
      </div>
      <h2 id="result-title" className="text-lg font-extrabold [text-shadow:2px_2px_0_#fff6dc]">
        오늘의 장사 결과
      </h2>

      <dl className="gx-panel p-2.5">
        {rows.map(([label, value, tone]) => (
          <div key={label} className="flex justify-between border-b-2 border-dashed border-border py-1.5 text-sm last:border-0">
            <dt>{label}</dt>
            <dd aria-label={label === "보유 금액" ? label : undefined} className={`font-bold ${tone ?? ""}`}>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="gx-panel p-2.5 text-center">
        <h3 className="mb-1 text-[13px] font-bold text-muted-foreground">명성</h3>
        <output aria-label="명성 변화" className="block text-3xl font-extrabold">
          {summary.reputationFrom}% →{" "}
          <span className={delta >= 0 ? "text-(--gx-green)" : "text-destructive"}>{summary.reputationTo}%</span>
        </output>
        <div className="gx-bar mt-1">
          <i style={{ width: `${summary.reputationTo}%` }} />
        </div>
        <p className="mt-2 border-2 border-border bg-card/90 px-2 py-1.5 text-xs leading-relaxed">
          {delta >= 0
            ? `명성이 ${delta}% 올랐어요. 실수 없이 빠르게 전달할수록 더 올라요.`
            : `명성이 ${-delta}% 떨어졌어요. 손님을 놓치면 크게 떨어져요.`}
        </p>
      </div>

      {onNextDay && (
        <Button
          type="button"
          onClick={onNextDay}
          className="h-12 border-[3px] border-(--gx-shadow) bg-(--gx-gold) text-[15px] font-extrabold text-foreground shadow-[3px_3px_0_var(--gx-shadow)] hover:bg-(--gx-gold)/90"
        >
          {final ? "최종 결과 보기" : `다음 날로 (${day + 1}일차)`}
        </Button>
      )}
      <Button
        type="button"
        variant="secondary"
        onClick={onRestart}
        className="h-11 border-[3px] border-border text-sm font-extrabold shadow-[3px_3px_0_var(--gx-shadow)]"
      >
        처음부터 다시
      </Button>
    </section>
  );
}
