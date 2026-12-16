import type { Scene } from "../base/base";

export function createSpot(container: HTMLElement, options: { name: string; people?: boolean; marks: readonly string[]; font: string; still?: boolean; time: number; signal?: AbortSignal }): Promise<Scene>;
