import { useEffect } from "react";

/** Frees GPU memory for geometries/textures created in code when the component unmounts. */
export function useDisposable(...items: ({ dispose: () => void } | null | undefined)[]) {
  useEffect(
    () => () => items.forEach((i) => i?.dispose()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    items,
  );
}
