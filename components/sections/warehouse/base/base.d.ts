export type Scene = {
  /** shows one moment */
  seek(t: number): void;
  info(): { calls: number; triangles: number };
  /** the still comes back */
  dispose(): void;
};
/** builds the scene over the still in `container`, a little at a time; it starts at `time`, and with
    `still` it stays there. With `tour`, the container says which step the picture is at (`data-step`) */
export function createBase(container: HTMLElement, options: { still?: boolean; time: number; signal?: AbortSignal; tour?: boolean }): Promise<Scene>;
