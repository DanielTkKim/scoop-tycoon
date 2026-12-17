# 새로 받은 저장소에서 `bun run typecheck`가 LayoutProps를 찾지 못한다

**Symptom**: `bun install` 직후 `bun run typecheck`가 `app/layout.tsx(23,50): error TS2304: Cannot find name 'LayoutProps'.`로 실패한다.

**Observed evidence**: Windows 11, bun 1.4.5, Next 16.4.5에서 `.next/types`가 없는 상태로 `bun run typecheck`를 실행하면 재현된다. `bunx next typegen`을 한 번 실행하면 같은 명령이 통과한다.

**Suspected cause**: `LayoutProps`는 Next가 `next typegen`, `next dev`, `next build` 때 생성하는 전역 타입이라, 생성 전에는 `tsc --noEmit`이 이 이름을 알지 못한다. 템플릿에 처음부터 있던 문제로 추정한다(미확인).

**What was tried**: 이번 작업에서는 `bunx next typegen`을 직접 한 번 실행해서 검증을 진행했고, 스크립트와 설정은 바꾸지 않았다.

**Proposed next step**: `package.json`의 `typecheck` 스크립트를 `next typegen && tsc --noEmit`으로 바꾸고, 새로 받은 저장소에서 `bun install && bun run typecheck`가 통과하는지 확인한다.
