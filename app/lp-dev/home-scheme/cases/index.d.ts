import type { BaseScene } from "../base/base";

export function createCase(
  id: string,
  container: HTMLElement,
  options: { logos: Readonly<Record<string, string>>; marks: readonly string[]; font: string; still?: boolean; time?: number; pixel?: number },
): Promise<BaseScene>;
