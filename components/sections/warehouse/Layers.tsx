import { Fragment } from "react";

import { LAYERS, type Layer } from "./data";

/** What a use case takes of the warehouse: the names of its layers, in the colours of its picture */
export function Layers({ of }: { of: readonly Layer[] }) {
  return (
    <p className="hs-from">
      {of.map((layer, i) => (
        <Fragment key={layer}>
          {i ? <span aria-hidden="true">+</span> : null}
          <b style={{ background: LAYERS[layer].tone }}>{LAYERS[layer].name}</b>
        </Fragment>
      ))}
      <span>in one warehouse</span>
    </p>
  );
}
