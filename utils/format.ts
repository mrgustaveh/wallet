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
  if (Number.isInteger(num)) {
    return num;
  } else if (typeof num === "number" && !isNaN(num)) {
    return parseFloat(num.toFixed(2));
  } else {
    return 0;
  }
};

export const formatTokentUnits = (balanceBN: bigint, decimals = 6): string => {
  const divisor = BigInt(10) ** BigInt(decimals);
  const whole = balanceBN / divisor;
  const fraction = balanceBN % divisor;
  return `${whole}.${fraction.toString().padStart(decimals, "0")}`;
};

export const decToUint256 = (decimalStr: string, decimals = 18) => {
  const parts = decimalStr.split(".");
  let intPart = BigInt(parts[0]) * 10n ** BigInt(decimals);

  if (parts.length > 1) {
    const frac = parts[1].padEnd(decimals, "0").slice(0, decimals);
    intPart += BigInt(frac);
  }

  const lowMask = (1n << 128n) - 1n;
  const low = intPart & lowMask;
  const high = intPart >> 128n;

  return { low, high };
};
