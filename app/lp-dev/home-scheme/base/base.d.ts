export type Spot = { x: number; y: number };
export type BaseScene = {
  /** where the tags stand, in px of the picture: crm, product, billing, market, ai, crm-out, apps */
  spots(): Record<string, Spot>;
  seek(t: number): void;
  info(): { calls: number; triangles: number };
  resize(): boolean;
  dispose(): void;
};
export function createBase(container: HTMLElement, options: { font: string; still?: boolean; time?: number; pixel?: number }): BaseScene;
