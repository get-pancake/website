export type Scene = {
  /** shows one moment */
  seek(t: number): void;
  info(): { calls: number; triangles: number };
  /** the still comes back */
  dispose(): void;
};
/** builds the scene over the still in `container`, a little at a time; it starts at `time`, and with
    `still` it stays there */
export function createBase(container: HTMLElement, options: { font: string; still?: boolean; time: number; signal?: AbortSignal }): Promise<Scene>;
