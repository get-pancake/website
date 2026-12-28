// The use cases, each loaded when the page needs it.

const CASES = {
  who: () => import("./who.js").then((m) => m.createWho),
  leads: () => import("./leads.js").then((m) => m.createLeads),
  upsell: () => import("./upsell.js").then((m) => m.createUpsell),
  churn: () => import("./churn.js").then((m) => m.createChurn),
  ambassadors: () => import("./ambassadors.js").then((m) => m.createAmbassadors),
  signals: () => import("./signals.js").then((m) => m.createSignals),
  contacts: () => import("./contacts.js").then((m) => m.createContacts),
  tam: () => import("./tam.js").then((m) => m.createTam),
  market: () => import("./market.js").then((m) => m.createMarket),
  account: () => import("./account.js").then((m) => m.createAccount),
};

export const createCase = async (id, container, options) => (await CASES[id]())(container, options);
