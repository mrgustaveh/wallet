interface formatopts {
  leading?: number;
  trailing?: number;
  delimiter?: string;
}

export const shortenString = (longstring: string, opts: formatopts = {}) => {
  const { leading = 4, trailing = 4, delimiter } = opts;

  const canonical = longstring;

  const l = Math.min(leading, canonical.length);
  const t = Math.min(trailing, canonical.length - l);

  return `${canonical.slice(0, l)}${
    delimiter ? delimiter : "…"
  }${canonical.slice(-t)}`;
};
