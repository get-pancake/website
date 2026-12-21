// The colors are the landing's tokens where the page defines them (inside .lp); the fallbacks
// are the same values, for a page that does not.
export const kitchenStyle = `
.pk-layer{position:absolute;inset:0;overflow:hidden;pointer-events:none;font-weight:600;line-height:1;letter-spacing:-.005em;-webkit-font-smoothing:antialiased}
.pk-badge{position:absolute;left:0;top:0;display:inline-flex;align-items:center;gap:.42em;padding:.3em .72em .3em .32em;border-radius:99em;white-space:nowrap;background:var(--lp-ink-0,#fff);color:var(--lp-ink-100,#2c002a);box-shadow:0 .06em .14em var(--lp-ink-tr-10,rgba(44,0,42,.1)),0 .45em 1.1em var(--lp-ink-tr-20,rgba(44,0,42,.2));will-change:transform,opacity;visibility:hidden}
.pk-ico{flex:none;display:grid;place-items:center;width:1.56em;height:1.56em;border-radius:.48em;background:var(--lp-page-bg,#fbf6f1)}
.pk-ico svg{display:block;width:1.06em;height:1.06em}
.pk-badge[data-kind=out]{background:var(--lp-ink-100,#2c002a);color:var(--lp-ink-20,#fff7ec)}
.pk-badge[data-kind=out] .pk-ico{border-radius:50%;background:var(--pk-tone,var(--lp-yellow-30,#ffbd7a));color:var(--lp-ink-100,#2c002a)}
.pk-badge[data-kind=late]{background:var(--lp-red-10,#ffd1c9);color:var(--lp-red-40,#ad001a)}
.pk-badge[data-kind=late] .pk-ico{border-radius:50%;background:var(--lp-red-40,#ad001a);color:var(--lp-ink-0,#fff)}
.pk-badge[data-kind=warn]{background:var(--lp-yellow-10,#ffe9d1);color:var(--lp-orange-40,#b20000)}
.pk-badge[data-kind=warn] .pk-ico{border-radius:50%;background:var(--lp-orange-20,#ffa45f);color:var(--lp-ink-100,#2c002a)}
.pk-badge[data-kind=wait]{color:var(--lp-ink-90,#6c4b65)}
.pk-badge[data-kind=wait] .pk-ico{border-radius:50%;background:var(--lp-blue-10,#d9e9ff);color:var(--lp-blue-40,#4660e7)}
.pk-num{font-variant-numeric:tabular-nums}
`;
