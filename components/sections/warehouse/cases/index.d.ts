import type { Scene } from "../base/base";

export function createCase(
  id: string,
  container: HTMLElement,
  options: { logos: Readonly<Record<string, string>>; font: string; still?: boolean; time: number; signal?: AbortSignal },
): Promise<Scene>;
