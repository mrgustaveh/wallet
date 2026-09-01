export const formatNumberSuffix = (num: number): string => {
  if (num >= 1e9) {
    return (num / 1e9).toFixed(2).replace(/\.?0+$/, "") + "B";
  } else if (num >= 1e6) {
    return (num / 1e6).toFixed(2).replace(/\.?0+$/, "") + "M";
  } else if (num >= 1e5) {
    return (num / 1e3).toFixed(2).replace(/\.?0+$/, "") + "K";
  } else {
    return num.toString();
  }
};

export const formatFloatNumber = (num: number): number => {
  return Number.isInteger(num) ? num : isNaN(num) ? 0 : parseFloat(num.toFixed(2));
};

export const formatTokentUnits = (balanceBN: bigint, decimals = 6): string => {
  const divisor = 10n ** BigInt(decimals);
  const whole = balanceBN / divisor;
  const fraction = balanceBN % divisor;
  return `${whole}.${fraction.toString().padStart(decimals, "0")}`;
};

export const decToUint256 = (decimalStr: string, decimals = 18) => {
  const parts = decimalStr.split(".");
  const divisor = 10n ** BigInt(decimals);
  let intPart = BigInt(parts[0]) * divisor;

  if (parts.length > 1) {
    const frac = parts[1].padEnd(decimals, "0").slice(0, decimals);
    intPart += BigInt(frac);
  }

  const low = intPart & ((1n << 128n) - 1n);
  const high = intPart >> 128n;

  return { low, high };
};
