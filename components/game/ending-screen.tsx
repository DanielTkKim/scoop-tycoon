"use client";

import { Button } from "@/components/ui/button";
import { TARGET_MONEY, TARGET_REPUTATION, TOTAL_DAYS } from "@/lib/game/progress";

export function judgeEnding(money: number, reputation: number): boolean {
  return money >= TARGET_MONEY && reputation >= TARGET_REPUTATION;
}

export function EndingScreen({
  money,
  reputation,
  onRestart,
}: {
  money: number;
  reputation: number;
  onRestart: () => void;
}) {
  const cleared = judgeEnding(money, reputation);
  const moneyOk = money >= TARGET_MONEY;
  const reputationOk = reputation >= TARGET_REPUTATION;
  const rows: [string, string, string, boolean][] = [
    ["보유 금액", `${money.toLocaleString("ko-KR")}원`, `목표 ${TARGET_MONEY.toLocaleString("ko-KR")}원`, moneyOk],
    ["명성", `${reputation}점`, `목표 ${TARGET_REPUTATION}점`, reputationOk],
  ];

  return (
    <section className="flex flex-col gap-3" aria-labelledby="ending-title">
      <div className="gx-hud">
        <span className="gx-pill">🏁 {TOTAL_DAYS}일 영업 끝</span>
      </div>
      <h2
        id="ending-title"
        className={`gx-tab mt-2 ${cleared ? "text-(--gx-green)" : "text-destructive"}`}
      >
        {cleared ? "🎉 성공! 스쿱 타이쿤이 됐어요" : "😢 아쉽게 실패했어요"}
      </h2>
      <dl className="gx-panel px-3 pt-6 pb-2">
        {rows.map(([label, value, goal, ok]) => (
          <div key={label} className="flex items-center justify-between border-b-2 border-dashed border-border py-2 text-sm last:border-0">
            <dt>{label}</dt>
            <dd className="text-right font-bold">
              <span aria-label={`최종 ${label}`}>{value}</span>
              <small className={`block text-[11px] ${ok ? "text-(--gx-green)" : "text-destructive"}`}>
                {goal} {ok ? "달성" : "미달"}
              </small>
            </dd>
          </div>
        ))}
      </dl>
      <p className="rounded-xl border-2 border-dashed border-border bg-white px-3 py-1.5 text-xs leading-relaxed">
        {cleared
          ? "10일 동안 돈과 명성을 모두 지켜 냈어요."
          : "10일이 끝났을 때 돈과 명성이 모두 목표 이상이어야 해요. 다시 도전해 보세요."}
      </p>
      <Button
        type="button"
        onClick={onRestart}
        className="h-13 rounded-2xl border-[3px] border-(--gx-shadow) bg-(--gx-gold) text-[17px] font-extrabold text-foreground shadow-[0_4px_0_var(--gx-shadow)] hover:bg-(--gx-gold)/90"
      >
        처음부터 다시
      </Button>
    </section>
  );
}
