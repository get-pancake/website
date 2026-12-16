/** where each tag stands, in % of the picture: crm, product, billing, market, ai, crm-out, apps */
export const SPOTS: Record<string, readonly [number, number]>;
/** up to this many pixels wide the names are beside the layers, not on their plates */
export const SMALL: number;
/** the right corner of each layer, in % of the picture: crm, product, billing, market */
export const CORNERS: Record<string, readonly [number, number]>;
