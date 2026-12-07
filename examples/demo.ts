import {
  BIG_THREE_BENCHMARKS,
  BROADBAND_BENCHMARKS,
  LIVE_TV_BENCHMARKS,
  MVNO_BENCHMARKS,
  ROAMING_DESTINATIONS_28,
  calculateBigThreeAnnualBenchmark,
  calculateBroadband24MonthBill,
  calculateLiveTvAnnual,
  calculateMvno12MonthBill,
  calculateRoamingTripCosts,
  normalizeEsimCostPerGb,
  selectBestTierForUsage,
} from "../src/index.ts";

console.log("=== 1. 24-Month US Broadband Promo-Cliff & Hardware Amortization ===");
const xfinity = BROADBAND_BENCHMARKS.find((p) => p.id === "xfinity")!;
const starlink = BROADBAND_BENCHMARKS.find((p) => p.id === "starlink")!;
const tmhi = BROADBAND_BENCHMARKS.find((p) => p.id === "t-mobile-home-internet")!;

const xfinityBill = calculateBroadband24MonthBill(xfinity, xfinity.tiers[1], {
  bringOwnRouter: false,
  needUnlimitedData: true,
});
const xfinityMetered = calculateBroadband24MonthBill(xfinity, xfinity.tiers[1], {
  bringOwnRouter: true,
  needUnlimitedData: false,
  monthlyDataUsageGb: 1500, // 271 GB over 1,229 GB cap -> 6 x $10 blocks = $60/mo overage
});
const starlinkBill = calculateBroadband24MonthBill(starlink, starlink.tiers[1], {
  bringOwnRouter: false,
  needUnlimitedData: true,
});
const tmhiBill = calculateBroadband24MonthBill(tmhi, tmhi.tiers[0], {
  bringOwnRouter: false,
  needUnlimitedData: true,
});

for (const res of [xfinityBill, xfinityMetered, starlinkBill, tmhiBill]) {
  console.log(
    `${res.provider.name} — ${res.tier.name}: Yr1=$${res.year1MonthlyUsd.toFixed(2)}/mo, Yr2=$${res.year2MonthlyUsd.toFixed(2)}/mo, Cliff=+$${res.year2CliffDeltaUsd.toFixed(2)}/mo, HW=$${res.oneTimeHardwareUsd} ($${res.amortizedHardwareMonthlyUsd.toFixed(2)}/mo), Overage=$${res.monthlyDataOverageUsd.toFixed(2)}/mo -> 24-Mo Total=$${res.total24MonthUsd.toFixed(2)} (Eff $${res.effectiveMonthlyAvgUsd.toFixed(2)}/mo)`
  );
}

console.log("\n=== 2. Multi-Line MVNO Tax-Inclusive vs. Tax-Excluded Annual Bill (4 Lines, 35GB+) ===");
const bigThree4Lines = calculateBigThreeAnnualBenchmark(BIG_THREE_BENCHMARKS, 4, "Any");
console.log(
  `Benchmark: ${bigThree4Lines.carrierName} = $${bigThree4Lines.monthlyOutOfPocketUsd.toFixed(2)}/mo ($${bigThree4Lines.annualOutOfPocketUsd.toFixed(2)}/yr)`
);

for (const id of ["us-mobile", "visible", "mint-mobile", "consumer-cellular"]) {
  const carrier = MVNO_BENCHMARKS.find((m) => m.id === id)!;
  const tier = selectBestTierForUsage(carrier, 35, true)!;
  const bill = calculateMvno12MonthBill(carrier, tier, 4, bigThree4Lines.annualOutOfPocketUsd, false);
  console.log(
    `${carrier.name} (${tier.name}, taxesIncluded=${carrier.taxesIncluded}, estTax=${carrier.estimatedTaxPct}%): Base=$${bill.monthlyBaseSubtotalUsd.toFixed(2)}/mo + Tax=$${bill.estimatedMonthlyTaxUsd.toFixed(2)}/mo -> Out-of-Pocket=$${bill.monthlyOutOfPocketUsd.toFixed(2)}/mo ($${bill.effectiveMonthlyPerLineUsd.toFixed(2)}/line), Annual Savings vs Big 3 = $${bill.savingsVsBigThreeUsd.toFixed(2)}`
  );
}

console.log("\n=== 3. Live TV Streaming RSN Hidden Fee Breakdown (vs. $142/mo Cable Avg) ===");
for (const tv of LIVE_TV_BENCHMARKS) {
  const result = calculateLiveTvAnnual(tv, BIG_THREE_BENCHMARKS.avgCableTvMonthlyUsd, {
    needBothEspnAndNfl: true,
    needExtraStreams: false,
  });
  console.log(
    `${result.planLabel}: Sticker=$${tv.monthlyUsd.toFixed(2)}/mo + RSN=$${tv.hiddenRegionalSportsFeeUsd.toFixed(2)}/mo -> Effective=$${result.effectiveMonthlyUsd.toFixed(2)}/mo ($${result.annualUsd.toFixed(2)}/yr, Savings vs Cable=$${result.annualSavingsVsCableUsd.toFixed(2)}/yr)`
  );
}

console.log(`\n=== 4. 28-Country Travel eSIM $/GB Normalizer & Roaming Savings (${ROAMING_DESTINATIONS_28.length} countries loaded) ===`);
const japan = ROAMING_DESTINATIONS_28.find((d) => d.slug === "japan")!;
const jpTrip = calculateRoamingTripCosts(japan, 10, 2, "standard");
console.log(
  `Japan 10-day trip (2 lines): AT&T Day Pass=$${jpTrip.attTotalUsd.toFixed(2)}, Verizon TravelPass=$${jpTrip.verizonTotalUsd.toFixed(2)}, T-Mobile Pass=$${jpTrip.tmobileTotalUsd.toFixed(2)}, Cheapest eSIM=$${jpTrip.cheapestEsimTotalUsd.toFixed(2)} (Max savings vs Verizon=$${jpTrip.maxSavingsVsVerizonUsd.toFixed(2)})`
);
const jpPerGb = normalizeEsimCostPerGb(japan, "14d");
for (const row of jpPerGb) {
  const gbLabel = row.isUnlimited ? "Unlimited (FUP)" : `${row.dataGb} GB`;
  const unitLabel = row.usdPerGb !== null ? `$${row.usdPerGb.toFixed(2)}/GB` : `$${row.usdPerDay.toFixed(2)}/day`;
  console.log(`  - ${row.providerName} (${row.planLabel}, ${gbLabel}): $${row.priceUsd.toFixed(2)} -> ${unitLabel}`);
}

// Assertions
if (ROAMING_DESTINATIONS_28.length !== 28) {
  throw new Error(`Expected 28 roaming countries, got ${ROAMING_DESTINATIONS_28.length}.`);
}
if (Math.round(starlinkBill.total24MonthUsd) !== 3229) {
  throw new Error(`Expected Starlink Residential 24-month total $3,229, got ${starlinkBill.total24MonthUsd}.`);
}
if (Math.round(tmhiBill.total24MonthUsd) !== 1200) {
  throw new Error(`Expected T-Mobile Rely 24-month total $1,200, got ${tmhiBill.total24MonthUsd}.`);
}
if (jpTrip.verizonTotalUsd !== 240 || jpTrip.attTotalUsd !== 180) {
  throw new Error(`Unexpected Japan carrier roaming totals: VZW=${jpTrip.verizonTotalUsd}, ATT=${jpTrip.attTotalUsd}`);
}
console.log("\nAll assertions passed.");
