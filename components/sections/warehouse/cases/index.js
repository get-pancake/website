// The use cases, each loaded when the page needs it.

const CASES = {
  icp: () => import("./icp.js").then((m) => m.createIcp),
  sequences: () => import("./sequences.js").then((m) => m.createSequences),
  upsell: () => import("./upsell.js").then((m) => m.createUpsell),
  churn: () => import("./churn.js").then((m) => m.createChurn),
  tam: () => import("./tam.js").then((m) => m.createTam),
  apps: () => import("./apps.js").then((m) => m.createApps),
};

export const createCase = async (id, container, options) => (await CASES[id]())(container, options);
