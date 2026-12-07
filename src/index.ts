/**
 * US Telecom, MVNO, Home Broadband, Live TV RSN & 28-Country Travel eSIM TCO Formulas.
 *
 * Zero external dependencies. Directly runnable on Node 22.6+ / Node 24+ or any TypeScript runtime.
 * Reference math & verified catalog benchmarks aligned with https://planbillchart.com
 */

export type NetworkName = "Verizon" | "AT&T" | "T-Mobile";
export type PromoCliffRisk = "None" | "Low" | "Medium" | "High";

export interface BigThreeCarrierBenchmark {
  id: string;
  name: string;
  network: NetworkName;
  lineMonthlyUsd: [number, number, number, number, number];
  taxesIncluded: boolean;
  highSpeedDataGb: number;
  hotspotGb: number;
  dayPassFirstLineUsd: number;
  dayPassExtraLineUsd: number;
  dayPassBillingCycleCapDays: number;
  mexicoCanadaIncluded: boolean;
}

export interface BigThreeBenchmarks {
  avgPostpaidTaxRatePct: number;
  avgMvnoExcludedTaxRatePct: number;
  avgCableTvMonthlyUsd: number;
  cableHiddenFeesNote: string;
  carriers: BigThreeCarrierBenchmark[];
}

export interface MvnoPlanTier {
  id: string;
  name: string;
  dataGb: number;
  isUnlimited: boolean;
  priorityData: boolean;
  hotspotGb: number;
  billingCycle: string;
  lineMonthlyUsd: [number, number, number, number, number];
  annualMonthlyPerLineUsd: number;
  introMonths: number;
  introMonthlyPerLineUsd: number;
}

export interface MvnoCarrier {
  id: string;
  name: string;
  networks: NetworkName[];
  taxesIncluded: boolean;
  estimatedTaxPct: number;
  promoCliffRisk: PromoCliffRisk;
  tiers: MvnoPlanTier[];
}

export interface BroadbandTier {
  id: string;
  name: string;
  downloadMbps: number;
  uploadMbps: number;
  introMonthlyUsd: number;
  introMonths: number;
  standardMonthlyUsd: number;
  equipmentIncluded: boolean;
}

export interface BroadbandProvider {
  id: string;
  name: string;
  technology: string;
  routerRentalMonthlyUsd: number;
  oneTimeHardwareUsd: number;
  byoRouterAllowed: boolean;
  dataCapGb: number | null;
  unlimitedAddOnMonthlyUsd: number;
  tiers: BroadbandTier[];
}

export interface LiveTvService {
  id: string;
  name: string;
  monthlyUsd: number;
  hiddenRegionalSportsFeeUsd: number;
  effectiveMonthlyUsd: number;
  orangePlusBlueMonthlyUsd?: number;
  simultaneousStreams: number;
  extraStreamsAddOnUsd: number;
  hasRegionalSportsNetworks: boolean;
}

export interface RoamingEsimOffer {
  providerId: string;
  providerName: string;
  plan7dLabel: string;
  price7dUsd: number;
  data7dGb: number;
  plan14dLabel: string;
  price14dUsd: number;
  data14dGb: number;
  hotspotAllowed: boolean;
}

export interface RoamingDestination {
  slug: string;
  name: string;
  region: string;
  isoCode: string;
  localNetworks: string;
  carrierRoaming: {
    attDayPassUsd: number;
    attExtraLineUsd: number;
    attCycleCapDays: number;
    attIncluded: boolean;
    verizonTravelPassUsd: number;
    verizonIncluded: boolean;
    tmobileHighSpeedGbIncluded: number;
    tmobilePass10Day5GbUsd: number;
  };
  esimOffers: RoamingEsimOffer[];
}

export interface MvnoAnnualResult {
  carrier: MvnoCarrier;
  tier: MvnoPlanTier;
  lines: number;
  monthlyBaseSubtotalUsd: number;
  estimatedMonthlyTaxUsd: number;
  monthlyOutOfPocketUsd: number;
  annualBaseUsd: number;
  annualTaxUsd: number;
  annualOutOfPocketUsd: number;
  effectiveMonthlyPerLineUsd: number;
  savingsVsBigThreeUsd: number;
}

export interface Broadband24MonthResult {
  provider: BroadbandProvider;
  tier: BroadbandTier;
  year1MonthlyUsd: number;
  year2MonthlyUsd: number;
  monthlyEquipmentFeeUsd: number;
  oneTimeHardwareUsd: number;
  amortizedHardwareMonthlyUsd: number;
  monthlyUnlimitedDataFeeUsd: number;
  monthlyDataOverageUsd: number;
  total24MonthUsd: number;
  effectiveMonthlyAvgUsd: number;
  year2CliffDeltaUsd: number;
  firstYearTotalUsd: number;
  secondYearTotalUsd: number;
}

export interface LiveTvAnnualResult {
  service: LiveTvService;
  baseMonthlyUsd: number;
  hiddenRsnFeeMonthlyUsd: number;
  extraStreamsMonthlyUsd: number;
  effectiveMonthlyUsd: number;
  annualUsd: number;
  annualRsnSurchargeUsd: number;
  annualSavingsVsCableUsd: number;
  planLabel: string;
}

export interface NormalizedEsimOffer {
  providerId: string;
  providerName: string;
  window: "7d" | "14d";
  planLabel: string;
  priceUsd: number;
  dataGb: number;
  isUnlimited: boolean;
  usdPerGb: number | null;
  usdPerDay: number;
  hotspotAllowed: boolean;
}

export interface RoamingTripResult {
  destination: string;
  days: number;
  lines: number;
  attTotalUsd: number;
  verizonTotalUsd: number;
  tmobileTotalUsd: number;
  esimRanking: Array<{
    providerId: string;
    providerName: string;
    planLabel: string;
    perLineUsd: number;
    totalUsd: number;
    savingsVsAttUsd: number;
    savingsVsVerizonUsd: number;
    hotspotAllowed: boolean;
  }>;
  cheapestEsimTotalUsd: number;
  maxSavingsVsVerizonUsd: number;
  maxSavingsVsAttUsd: number;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function clampLines(lines: number): 1 | 2 | 3 | 4 | 5 {
  const rounded = Math.round(lines);
  if (rounded <= 1) return 1;
  if (rounded >= 5) return 5;
  return rounded as 1 | 2 | 3 | 4 | 5;
}

/**
 * Picks the lowest-cost tier on an MVNO that meets the requested data & hotspot needs.
 */
export function selectBestTierForUsage(
  carrier: MvnoCarrier,
  dataGbPerLine: number,
  requireHotspot: boolean
): MvnoPlanTier | null {
  const candidates = carrier.tiers.filter((tier) => {
    const meetsData = tier.isUnlimited || tier.dataGb >= dataGbPerLine;
    const meetsHotspot = !requireHotspot || tier.hotspotGb > 0;
    return meetsData && meetsHotspot;
  });
  if (candidates.length === 0) return null;
  return [...candidates].sort((a, b) => a.lineMonthlyUsd[0] - b.lineMonthlyUsd[0])[0];
}

/**
 * Computes tax-adjusted Big 3 postpaid benchmark (AT&T / Verizon / T-Mobile).
 */
export function calculateBigThreeAnnualBenchmark(
  benchmarks: BigThreeBenchmarks,
  lines: number,
  preferredNetwork: NetworkName | "Any" = "Any"
): {
  carrierName: string;
  monthlyOutOfPocketUsd: number;
  annualOutOfPocketUsd: number;
} {
  const idx = clampLines(lines) - 1;
  const matching =
    preferredNetwork === "Any"
      ? benchmarks.carriers
      : benchmarks.carriers.filter((c) => c.network === preferredNetwork);
  const pool = matching.length > 0 ? matching : benchmarks.carriers;

  const totals = pool.map((carrier) => {
    const base = carrier.lineMonthlyUsd[idx];
    const taxMultiplier = carrier.taxesIncluded
      ? 1
      : 1 + benchmarks.avgPostpaidTaxRatePct / 100;
    const monthly = base * taxMultiplier;
    return {
      name: carrier.name,
      monthly,
      annual: monthly * 12,
    };
  });

  if (preferredNetwork !== "Any" && totals.length === 1) {
    return {
      carrierName: totals[0].name,
      monthlyOutOfPocketUsd: round2(totals[0].monthly),
      annualOutOfPocketUsd: round2(totals[0].annual),
    };
  }

  const avgMonthly =
    totals.reduce((sum, item) => sum + item.monthly, 0) / totals.length;
  return {
    carrierName: "Big 3 Postpaid Average (AT&T / Verizon / T-Mobile)",
    monthlyOutOfPocketUsd: round2(avgMonthly),
    annualOutOfPocketUsd: round2(avgMonthly * 12),
  };
}

/**
 * Computes 12-month MVNO out-of-pocket spend adjusting for tax-inclusive vs. tax-excluded
 * billing, intro promo roll-offs, and optional annual prepay discounts.
 */
export function calculateMvno12MonthBill(
  carrier: MvnoCarrier,
  tier: MvnoPlanTier,
  lines: number,
  bigThreeAnnualUsd: number,
  useAnnualPrepay = false
): MvnoAnnualResult {
  const safeLines = clampLines(lines);
  const idx = safeLines - 1;
  const regularTotalMonthly = tier.lineMonthlyUsd[idx];
  let annualBaseUsd: number;

  if (useAnnualPrepay && tier.annualMonthlyPerLineUsd > 0) {
    const annualPerLine = tier.annualMonthlyPerLineUsd * 12 * safeLines;
    annualBaseUsd = Math.min(annualPerLine, regularTotalMonthly * 12);
  } else if (
    tier.introMonths > 0 &&
    tier.introMonthlyPerLineUsd < regularTotalMonthly / safeLines
  ) {
    const introTotal = tier.introMonthlyPerLineUsd * safeLines * tier.introMonths;
    const remainingMonths = Math.max(0, 12 - tier.introMonths);
    annualBaseUsd = introTotal + regularTotalMonthly * remainingMonths;
  } else {
    annualBaseUsd = regularTotalMonthly * 12;
  }

  const taxRate = carrier.taxesIncluded ? 0 : carrier.estimatedTaxPct / 100;
  const annualTaxUsd = annualBaseUsd * taxRate;
  const annualOutOfPocketUsd = annualBaseUsd + annualTaxUsd;
  const monthlyOutOfPocketUsd = annualOutOfPocketUsd / 12;

  return {
    carrier,
    tier,
    lines: safeLines,
    monthlyBaseSubtotalUsd: round2(annualBaseUsd / 12),
    estimatedMonthlyTaxUsd: round2(annualTaxUsd / 12),
    monthlyOutOfPocketUsd: round2(monthlyOutOfPocketUsd),
    annualBaseUsd: round2(annualBaseUsd),
    annualTaxUsd: round2(annualTaxUsd),
    annualOutOfPocketUsd: round2(annualOutOfPocketUsd),
    effectiveMonthlyPerLineUsd: round2(monthlyOutOfPocketUsd / safeLines),
    savingsVsBigThreeUsd: round2(Math.max(0, bigThreeAnnualUsd - annualOutOfPocketUsd)),
  };
}

/**
 * Computes metered monthly cable data-cap overage fee ($10 per 50 GB block above cap,
 * capped at $100/mo — standard US cable ISP schedule).
 */
export function calculateDataCapOverageMonthlyUsd(
  dataCapGb: number | null,
  monthlyUsageGb: number,
  blockGb = 50,
  usdPerBlock = 10,
  monthlyOverageCapUsd = 100
): number {
  if (dataCapGb === null || monthlyUsageGb <= dataCapGb) return 0;
  const excessGb = monthlyUsageGb - dataCapGb;
  const blocks = Math.ceil(excessGb / blockGb);
  return Math.min(monthlyOverageCapUsd, blocks * usdPerBlock);
}

/**
 * Computes 24-month home broadband TCO accounting for Year-2 promo cliffs, gateway rental,
 * Xfinity xFi Complete bundling, unlimited data add-on vs. metered cap overages, and
 * one-time satellite hardware kit amortization (e.g., Starlink $349 kit).
 */
export function calculateBroadband24MonthBill(
  provider: BroadbandProvider,
  tier: BroadbandTier,
  options: {
    bringOwnRouter: boolean;
    needUnlimitedData: boolean;
    monthlyDataUsageGb?: number;
  }
): Broadband24MonthResult {
  const monthlyEquipmentFeeUsd =
    tier.equipmentIncluded || (options.bringOwnRouter && provider.byoRouterAllowed)
      ? 0
      : provider.routerRentalMonthlyUsd;

  const monthlyUnlimitedDataFeeUsd =
    options.needUnlimitedData && provider.dataCapGb !== null
      ? provider.unlimitedAddOnMonthlyUsd
      : 0;

  const monthlyDataOverageUsd =
    !options.needUnlimitedData &&
    options.monthlyDataUsageGb !== undefined &&
    provider.dataCapGb !== null
      ? calculateDataCapOverageMonthlyUsd(provider.dataCapGb, options.monthlyDataUsageGb)
      : 0;

  // On Xfinity xFi Complete ($30/mo), the $15/mo gateway rental is bundled inside the $30 unlimited fee
  const combinedAddonFee =
    provider.id === "xfinity" && monthlyUnlimitedDataFeeUsd > 0
      ? monthlyUnlimitedDataFeeUsd
      : monthlyEquipmentFeeUsd + monthlyUnlimitedDataFeeUsd + monthlyDataOverageUsd;

  const introMonths = Math.min(24, Math.max(0, tier.introMonths));
  const postIntroMonths = 24 - introMonths;
  const oneTimeHardwareUsd = provider.oneTimeHardwareUsd ?? 0;

  const year1MonthlyUsd = tier.introMonthlyUsd + combinedAddonFee;
  const year2MonthlyUsd = tier.standardMonthlyUsd + combinedAddonFee;

  const firstYearTotalUsd =
    oneTimeHardwareUsd +
    (introMonths >= 12
      ? year1MonthlyUsd * 12
      : year1MonthlyUsd * introMonths + year2MonthlyUsd * (12 - introMonths));

  const secondYearTotalUsd =
    introMonths >= 24
      ? year1MonthlyUsd * 12
      : introMonths > 12
        ? year1MonthlyUsd * (introMonths - 12) + year2MonthlyUsd * (24 - introMonths)
        : year2MonthlyUsd * 12;

  const total24MonthUsd =
    oneTimeHardwareUsd +
    year1MonthlyUsd * introMonths +
    year2MonthlyUsd * postIntroMonths;

  return {
    provider,
    tier,
    year1MonthlyUsd: round2(year1MonthlyUsd),
    year2MonthlyUsd: round2(year2MonthlyUsd),
    monthlyEquipmentFeeUsd:
      provider.id === "xfinity" && monthlyUnlimitedDataFeeUsd > 0
        ? 0
        : round2(monthlyEquipmentFeeUsd),
    oneTimeHardwareUsd: round2(oneTimeHardwareUsd),
    amortizedHardwareMonthlyUsd: round2(oneTimeHardwareUsd / 24),
    monthlyUnlimitedDataFeeUsd: round2(monthlyUnlimitedDataFeeUsd),
    monthlyDataOverageUsd: round2(monthlyDataOverageUsd),
    total24MonthUsd: round2(total24MonthUsd),
    effectiveMonthlyAvgUsd: round2(total24MonthUsd / 24),
    year2CliffDeltaUsd: round2(Math.max(0, tier.standardMonthlyUsd - tier.introMonthlyUsd)),
    firstYearTotalUsd: round2(firstYearTotalUsd),
    secondYearTotalUsd: round2(secondYearTotalUsd),
  };
}

/**
 * Computes true annual Live TV streaming spend including hidden Regional Sports Network (RSN)
 * fees, Sling Orange+Blue dual-sports uplift, and extra simultaneous stream add-ons.
 */
export function calculateLiveTvAnnual(
  service: LiveTvService,
  cableMonthlyUsd: number,
  options: {
    needBothEspnAndNfl: boolean;
    needExtraStreams: boolean;
  }
): LiveTvAnnualResult {
  let baseMonthlyUsd = service.monthlyUsd;
  let monthly = service.effectiveMonthlyUsd;
  let planLabel = service.name;

  if (
    service.id === "sling-tv" &&
    options.needBothEspnAndNfl &&
    service.orangePlusBlueMonthlyUsd
  ) {
    baseMonthlyUsd = service.orangePlusBlueMonthlyUsd;
    monthly = service.orangePlusBlueMonthlyUsd;
    planLabel = "Sling Orange + Blue";
  }

  const extraStreamsMonthlyUsd =
    options.needExtraStreams && service.extraStreamsAddOnUsd > 0
      ? service.extraStreamsAddOnUsd
      : 0;
  monthly += extraStreamsMonthlyUsd;

  const annualUsd = monthly * 12;
  const cableAnnualUsd = cableMonthlyUsd * 12;

  return {
    service,
    baseMonthlyUsd: round2(baseMonthlyUsd),
    hiddenRsnFeeMonthlyUsd: round2(service.hiddenRegionalSportsFeeUsd),
    extraStreamsMonthlyUsd: round2(extraStreamsMonthlyUsd),
    effectiveMonthlyUsd: round2(monthly),
    annualUsd: round2(annualUsd),
    annualRsnSurchargeUsd: round2(service.hiddenRegionalSportsFeeUsd * 12),
    annualSavingsVsCableUsd: round2(cableAnnualUsd - annualUsd),
    planLabel,
  };
}

/**
 * Normalizes a destination's travel eSIM catalog into $/GB (for fixed-data packs)
 * and $/day (for unlimited FUP packs like Holafly), sorted by best unit value.
 */
export function normalizeEsimCostPerGb(
  dest: RoamingDestination,
  window: "7d" | "14d" = "14d"
): NormalizedEsimOffer[] {
  const days = window === "7d" ? 7 : 14;
  return dest.esimOffers
    .map((offer) => {
      const priceUsd = window === "7d" ? offer.price7dUsd : offer.price14dUsd;
      const dataGb = window === "7d" ? offer.data7dGb : offer.data14dGb;
      const planLabel = window === "7d" ? offer.plan7dLabel : offer.plan14dLabel;
      const isUnlimited = dataGb >= 999;

      return {
        providerId: offer.providerId,
        providerName: offer.providerName,
        window,
        planLabel,
        priceUsd: round2(priceUsd),
        dataGb,
        isUnlimited,
        usdPerGb: isUnlimited ? null : round2(priceUsd / dataGb),
        usdPerDay: round2(priceUsd / days),
        hotspotAllowed: offer.hotspotAllowed,
      };
    })
    .sort((a, b) => {
      if (a.usdPerGb !== null && b.usdPerGb !== null) return a.usdPerGb - b.usdPerGb;
      if (a.usdPerGb !== null) return -1;
      if (b.usdPerGb !== null) return 1;
      return a.usdPerDay - b.usdPerDay;
    });
}

/**
 * Compares AT&T Day Pass, Verizon TravelPass, T-Mobile International Pass, and local travel eSIMs
 * for a given destination, trip length (1-30 days), line count (1-5), and data tier.
 */
export function calculateRoamingTripCosts(
  dest: RoamingDestination,
  days: number,
  lines: number,
  dataTier: "light" | "standard" | "unlimited"
): RoamingTripResult {
  const safeDays = Math.min(30, Math.max(1, Math.round(days)));
  const safeLines = clampLines(lines);

  const attBilledDays = Math.min(safeDays, dest.carrierRoaming.attCycleCapDays);
  const attTotalUsd = dest.carrierRoaming.attIncluded
    ? 0
    : attBilledDays *
      (dest.carrierRoaming.attDayPassUsd +
        Math.max(0, safeLines - 1) * dest.carrierRoaming.attExtraLineUsd);

  const verizonTotalUsd = dest.carrierRoaming.verizonIncluded
    ? 0
    : safeDays * dest.carrierRoaming.verizonTravelPassUsd * safeLines;

  const tmobilePerLine =
    dataTier === "light" && dest.carrierRoaming.tmobileHighSpeedGbIncluded >= 5
      ? 0
      : safeDays <= 10
        ? dest.carrierRoaming.tmobilePass10Day5GbUsd
        : 50;
  const tmobileTotalUsd = tmobilePerLine * safeLines;

  const esimRanking = dest.esimOffers
    .map((offer) => {
      let perLineUsd: number;
      let planLabel: string;

      if (offer.providerId === "holafly") {
        if (safeDays <= 7) {
          perLineUsd = round2((offer.price7dUsd / 7) * safeDays);
          planLabel = `${safeDays} Days Unlimited`;
        } else if (safeDays <= 14) {
          perLineUsd = round2(
            offer.price7dUsd +
              ((offer.price14dUsd - offer.price7dUsd) / 7) * (safeDays - 7)
          );
          planLabel = `${safeDays} Days Unlimited`;
        } else {
          const extraDays = safeDays - 14;
          perLineUsd = round2(offer.price14dUsd + extraDays * 2.5);
          planLabel = `${safeDays} Days Unlimited`;
        }
      } else if (dataTier === "light" && safeDays <= 7) {
        perLineUsd = offer.price7dUsd;
        planLabel = offer.plan7dLabel;
      } else if (dataTier === "unlimited") {
        perLineUsd = round2(offer.price14dUsd * 1.85);
        planLabel = "20GB High-Speed Pack";
      } else {
        perLineUsd = offer.price14dUsd;
        planLabel = offer.plan14dLabel;
      }

      const totalUsd = round2(perLineUsd * safeLines);
      return {
        providerId: offer.providerId,
        providerName: offer.providerName,
        planLabel,
        perLineUsd,
        totalUsd,
        savingsVsAttUsd: round2(Math.max(0, attTotalUsd - totalUsd)),
        savingsVsVerizonUsd: round2(Math.max(0, verizonTotalUsd - totalUsd)),
        hotspotAllowed: offer.hotspotAllowed,
      };
    })
    .sort((a, b) => a.totalUsd - b.totalUsd);

  const cheapestEsimTotalUsd = esimRanking[0]?.totalUsd ?? 0;

  return {
    destination: dest.name,
    days: safeDays,
    lines: safeLines,
    attTotalUsd: round2(attTotalUsd),
    verizonTotalUsd: round2(verizonTotalUsd),
    tmobileTotalUsd: round2(tmobileTotalUsd),
    esimRanking,
    cheapestEsimTotalUsd,
    maxSavingsVsVerizonUsd: round2(Math.max(0, verizonTotalUsd - cheapestEsimTotalUsd)),
    maxSavingsVsAttUsd: round2(Math.max(0, attTotalUsd - cheapestEsimTotalUsd)),
  };
}

export const BIG_THREE_BENCHMARKS: BigThreeBenchmarks = {
  "avgPostpaidTaxRatePct": 16.5,
  "avgMvnoExcludedTaxRatePct": 11.8,
  "avgCableTvMonthlyUsd": 142,
  "cableHiddenFeesNote": "Typical US cable TV invoices add $22–$32/mo in Broadcast TV Fees, Regional Sports Fees, and $10–$15/mo per set-top box on top of the headline package rate.",
  "carriers": [
    {
      "id": "att-postpaid",
      "name": "AT&T Unlimited Extra EL",
      "network": "AT&T",
      "lineMonthlyUsd": [
        75.99,
        131.98,
        152.97,
        163.96,
        179.95
      ],
      "taxesIncluded": false,
      "highSpeedDataGb": 75,
      "hotspotGb": 30,
      "dayPassFirstLineUsd": 12,
      "dayPassExtraLineUsd": 6,
      "dayPassBillingCycleCapDays": 10,
      "mexicoCanadaIncluded": true
    },
    {
      "id": "verizon-postpaid",
      "name": "Verizon Unlimited Plus",
      "network": "Verizon",
      "lineMonthlyUsd": [
        80,
        140,
        165,
        180,
        210
      ],
      "taxesIncluded": false,
      "highSpeedDataGb": 999,
      "hotspotGb": 30,
      "dayPassFirstLineUsd": 12,
      "dayPassExtraLineUsd": 12,
      "dayPassBillingCycleCapDays": 30,
      "mexicoCanadaIncluded": true
    },
    {
      "id": "t-mobile-postpaid",
      "name": "T-Mobile Go5G Plus",
      "network": "T-Mobile",
      "lineMonthlyUsd": [
        90,
        150,
        150,
        185,
        220
      ],
      "taxesIncluded": true,
      "highSpeedDataGb": 999,
      "hotspotGb": 50,
      "dayPassFirstLineUsd": 5,
      "dayPassExtraLineUsd": 5,
      "dayPassBillingCycleCapDays": 30,
      "mexicoCanadaIncluded": true
    }
  ]
};

export const MVNO_BENCHMARKS: MvnoCarrier[] = [
  {
    "id": "us-mobile",
    "name": "US Mobile",
    "networks": [
      "Verizon",
      "AT&T",
      "T-Mobile"
    ],
    "taxesIncluded": true,
    "estimatedTaxPct": 0,
    "promoCliffRisk": "Low",
    "tiers": [
      {
        "id": "usm-light",
        "name": "Light Plan (2GB)",
        "dataGb": 2,
        "isUnlimited": false,
        "priorityData": true,
        "hotspotGb": 2,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          10,
          20,
          30,
          40,
          50
        ],
        "annualMonthlyPerLineUsd": 8,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 10
      },
      {
        "id": "usm-by-the-gig-10",
        "name": "By The Gig (10GB Shared)",
        "dataGb": 10,
        "isUnlimited": false,
        "priorityData": true,
        "hotspotGb": 10,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          20,
          28,
          36,
          44,
          52
        ],
        "annualMonthlyPerLineUsd": 20,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 20
      },
      {
        "id": "usm-unlimited-starter",
        "name": "Unlimited Starter",
        "dataGb": 35,
        "isUnlimited": true,
        "priorityData": true,
        "hotspotGb": 10,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          25,
          50,
          75,
          100,
          125
        ],
        "annualMonthlyPerLineUsd": 22.5,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 25
      },
      {
        "id": "usm-unlimited-premium",
        "name": "Unlimited Premium",
        "dataGb": 100,
        "isUnlimited": true,
        "priorityData": true,
        "hotspotGb": 50,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          44,
          88,
          132,
          176,
          220
        ],
        "annualMonthlyPerLineUsd": 32.5,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 44
      }
    ]
  },
  {
    "id": "mint-mobile",
    "name": "Mint Mobile",
    "networks": [
      "T-Mobile"
    ],
    "taxesIncluded": false,
    "estimatedTaxPct": 12,
    "promoCliffRisk": "High",
    "tiers": [
      {
        "id": "mint-5gb",
        "name": "5GB Plan (12-Mo Renewal)",
        "dataGb": 5,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 5,
        "billingCycle": "12-Month Prepay",
        "lineMonthlyUsd": [
          15,
          30,
          45,
          60,
          75
        ],
        "annualMonthlyPerLineUsd": 15,
        "introMonths": 3,
        "introMonthlyPerLineUsd": 15
      },
      {
        "id": "mint-15gb",
        "name": "15GB Plan (12-Mo Renewal)",
        "dataGb": 15,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 15,
        "billingCycle": "12-Month Prepay",
        "lineMonthlyUsd": [
          20,
          40,
          60,
          80,
          100
        ],
        "annualMonthlyPerLineUsd": 20,
        "introMonths": 3,
        "introMonthlyPerLineUsd": 15
      },
      {
        "id": "mint-20gb",
        "name": "20GB Plan (12-Mo Renewal)",
        "dataGb": 20,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 20,
        "billingCycle": "12-Month Prepay",
        "lineMonthlyUsd": [
          25,
          50,
          75,
          100,
          125
        ],
        "annualMonthlyPerLineUsd": 25,
        "introMonths": 3,
        "introMonthlyPerLineUsd": 15
      },
      {
        "id": "mint-unlimited",
        "name": "Unlimited (12-Mo Renewal)",
        "dataGb": 40,
        "isUnlimited": true,
        "priorityData": false,
        "hotspotGb": 10,
        "billingCycle": "12-Month Prepay",
        "lineMonthlyUsd": [
          30,
          60,
          90,
          120,
          150
        ],
        "annualMonthlyPerLineUsd": 30,
        "introMonths": 3,
        "introMonthlyPerLineUsd": 15
      }
    ]
  },
  {
    "id": "visible",
    "name": "Visible",
    "networks": [
      "Verizon"
    ],
    "taxesIncluded": true,
    "estimatedTaxPct": 0,
    "promoCliffRisk": "Low",
    "tiers": [
      {
        "id": "visible-base",
        "name": "Visible Base",
        "dataGb": 50,
        "isUnlimited": true,
        "priorityData": false,
        "hotspotGb": 999,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          25,
          50,
          75,
          100,
          125
        ],
        "annualMonthlyPerLineUsd": 22.92,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 25
      },
      {
        "id": "visible-plus",
        "name": "Visible+",
        "dataGb": 50,
        "isUnlimited": true,
        "priorityData": true,
        "hotspotGb": 999,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          45,
          90,
          135,
          180,
          225
        ],
        "annualMonthlyPerLineUsd": 32.92,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 45
      }
    ]
  },
  {
    "id": "tello",
    "name": "Tello Mobile",
    "networks": [
      "T-Mobile"
    ],
    "taxesIncluded": false,
    "estimatedTaxPct": 10.5,
    "promoCliffRisk": "Low",
    "tiers": [
      {
        "id": "tello-2gb",
        "name": "2GB + Unlimited Talk/Text",
        "dataGb": 2,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 2,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          10,
          20,
          30,
          40,
          50
        ],
        "annualMonthlyPerLineUsd": 10,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 10
      },
      {
        "id": "tello-5gb",
        "name": "5GB + Unlimited Talk/Text",
        "dataGb": 5,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 5,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          14,
          28,
          42,
          56,
          70
        ],
        "annualMonthlyPerLineUsd": 14,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 14
      },
      {
        "id": "tello-10gb",
        "name": "10GB + Unlimited Talk/Text",
        "dataGb": 10,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 10,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          19,
          38,
          57,
          76,
          95
        ],
        "annualMonthlyPerLineUsd": 19,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 19
      },
      {
        "id": "tello-unlimited",
        "name": "Unlimited (35GB High-Speed)",
        "dataGb": 35,
        "isUnlimited": true,
        "priorityData": false,
        "hotspotGb": 5,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          25,
          50,
          75,
          100,
          125
        ],
        "annualMonthlyPerLineUsd": 25,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 25
      }
    ]
  },
  {
    "id": "consumer-cellular",
    "name": "Consumer Cellular",
    "networks": [
      "AT&T"
    ],
    "taxesIncluded": false,
    "estimatedTaxPct": 14.5,
    "promoCliffRisk": "Low",
    "tiers": [
      {
        "id": "cc-1gb",
        "name": "1GB Talk & Text",
        "dataGb": 1,
        "isUnlimited": false,
        "priorityData": true,
        "hotspotGb": 1,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          20,
          35,
          50,
          65,
          80
        ],
        "annualMonthlyPerLineUsd": 20,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 20
      },
      {
        "id": "cc-5gb",
        "name": "5GB Shared Data",
        "dataGb": 5,
        "isUnlimited": false,
        "priorityData": true,
        "hotspotGb": 5,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          25,
          40,
          55,
          70,
          85
        ],
        "annualMonthlyPerLineUsd": 25,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 25
      },
      {
        "id": "cc-10gb",
        "name": "10GB Shared Data",
        "dataGb": 10,
        "isUnlimited": false,
        "priorityData": true,
        "hotspotGb": 10,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          35,
          50,
          65,
          80,
          95
        ],
        "annualMonthlyPerLineUsd": 35,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 35
      },
      {
        "id": "cc-unlimited",
        "name": "Unlimited (50GB High-Speed)",
        "dataGb": 50,
        "isUnlimited": true,
        "priorityData": true,
        "hotspotGb": 50,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          50,
          65,
          95,
          125,
          155
        ],
        "annualMonthlyPerLineUsd": 50,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 50
      }
    ]
  },
  {
    "id": "boost-mobile",
    "name": "Boost Mobile",
    "networks": [
      "AT&T",
      "T-Mobile"
    ],
    "taxesIncluded": false,
    "estimatedTaxPct": 12.5,
    "promoCliffRisk": "Low",
    "tiers": [
      {
        "id": "boost-unlimited-25",
        "name": "Unlimited ($25 Autopay)",
        "dataGb": 30,
        "isUnlimited": true,
        "priorityData": false,
        "hotspotGb": 0,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          25,
          50,
          75,
          100,
          125
        ],
        "annualMonthlyPerLineUsd": 25,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 25
      },
      {
        "id": "boost-unlimited-plus",
        "name": "Unlimited+",
        "dataGb": 40,
        "isUnlimited": true,
        "priorityData": false,
        "hotspotGb": 12,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          50,
          100,
          150,
          200,
          250
        ],
        "annualMonthlyPerLineUsd": 50,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 50
      },
      {
        "id": "boost-unlimited-premium",
        "name": "Unlimited Premium",
        "dataGb": 50,
        "isUnlimited": true,
        "priorityData": true,
        "hotspotGb": 30,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          60,
          120,
          180,
          240,
          300
        ],
        "annualMonthlyPerLineUsd": 60,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 60
      }
    ]
  },
  {
    "id": "google-fi",
    "name": "Google Fi Wireless",
    "networks": [
      "T-Mobile"
    ],
    "taxesIncluded": false,
    "estimatedTaxPct": 13,
    "promoCliffRisk": "Low",
    "tiers": [
      {
        "id": "fi-flexible",
        "name": "Flexible ($20 + $10/GB)",
        "dataGb": 3,
        "isUnlimited": false,
        "priorityData": true,
        "hotspotGb": 3,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          50,
          95,
          140,
          185,
          230
        ],
        "annualMonthlyPerLineUsd": 50,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 50
      },
      {
        "id": "fi-simply-unlimited",
        "name": "Simply Unlimited",
        "dataGb": 35,
        "isUnlimited": true,
        "priorityData": true,
        "hotspotGb": 5,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          50,
          80,
          90,
          100,
          125
        ],
        "annualMonthlyPerLineUsd": 50,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 50
      },
      {
        "id": "fi-unlimited-plus",
        "name": "Unlimited Plus (Global Roaming)",
        "dataGb": 50,
        "isUnlimited": true,
        "priorityData": true,
        "hotspotGb": 50,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          65,
          110,
          135,
          160,
          200
        ],
        "annualMonthlyPerLineUsd": 65,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 65
      }
    ]
  },
  {
    "id": "cricket-wireless",
    "name": "Cricket Wireless",
    "networks": [
      "AT&T"
    ],
    "taxesIncluded": true,
    "estimatedTaxPct": 0,
    "promoCliffRisk": "Low",
    "tiers": [
      {
        "id": "cricket-5gb",
        "name": "5GB Plan",
        "dataGb": 5,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 0,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          30,
          60,
          90,
          120,
          150
        ],
        "annualMonthlyPerLineUsd": 30,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 30
      },
      {
        "id": "cricket-core",
        "name": "Cricket Core Unlimited",
        "dataGb": 50,
        "isUnlimited": true,
        "priorityData": false,
        "hotspotGb": 0,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          55,
          80,
          90,
          100,
          125
        ],
        "annualMonthlyPerLineUsd": 55,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 55
      },
      {
        "id": "cricket-more",
        "name": "Cricket More Unlimited",
        "dataGb": 999,
        "isUnlimited": true,
        "priorityData": true,
        "hotspotGb": 15,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          60,
          90,
          110,
          130,
          160
        ],
        "annualMonthlyPerLineUsd": 60,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 60
      }
    ]
  },
  {
    "id": "metro-by-t-mobile",
    "name": "Metro by T-Mobile",
    "networks": [
      "T-Mobile"
    ],
    "taxesIncluded": true,
    "estimatedTaxPct": 0,
    "promoCliffRisk": "Low",
    "tiers": [
      {
        "id": "metro-byod-25",
        "name": "BYOD Unlimited ($25 Autopay)",
        "dataGb": 35,
        "isUnlimited": true,
        "priorityData": false,
        "hotspotGb": 0,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          25,
          50,
          75,
          100,
          125
        ],
        "annualMonthlyPerLineUsd": 25,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 25
      },
      {
        "id": "metro-flex-start",
        "name": "Metro Flex Start",
        "dataGb": 35,
        "isUnlimited": true,
        "priorityData": false,
        "hotspotGb": 8,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          50,
          80,
          110,
          130,
          160
        ],
        "annualMonthlyPerLineUsd": 50,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 50
      },
      {
        "id": "metro-flex-plus",
        "name": "Metro Flex Plus (Prime Included)",
        "dataGb": 35,
        "isUnlimited": true,
        "priorityData": false,
        "hotspotGb": 25,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          60,
          90,
          120,
          140,
          175
        ],
        "annualMonthlyPerLineUsd": 60,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 60
      }
    ]
  },
  {
    "id": "red-pocket",
    "name": "Red Pocket Mobile",
    "networks": [
      "Verizon",
      "AT&T",
      "T-Mobile"
    ],
    "taxesIncluded": false,
    "estimatedTaxPct": 12,
    "promoCliffRisk": "Medium",
    "tiers": [
      {
        "id": "rp-5gb",
        "name": "5GB Plan",
        "dataGb": 5,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 5,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          20,
          40,
          60,
          80,
          100
        ],
        "annualMonthlyPerLineUsd": 15,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 20
      },
      {
        "id": "rp-10gb",
        "name": "10GB Plan",
        "dataGb": 10,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 10,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          30,
          50,
          70,
          90,
          110
        ],
        "annualMonthlyPerLineUsd": 22,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 30
      },
      {
        "id": "rp-unlimited-50",
        "name": "Unlimited (50GB High-Speed)",
        "dataGb": 50,
        "isUnlimited": true,
        "priorityData": false,
        "hotspotGb": 20,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          40,
          60,
          80,
          100,
          120
        ],
        "annualMonthlyPerLineUsd": 30,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 40
      }
    ]
  },
  {
    "id": "att-prepaid",
    "name": "AT&T Prepaid",
    "networks": [
      "AT&T"
    ],
    "taxesIncluded": false,
    "estimatedTaxPct": 11,
    "promoCliffRisk": "Low",
    "tiers": [
      {
        "id": "attp-annual-16gb",
        "name": "12-Month 16GB ($300/yr)",
        "dataGb": 16,
        "isUnlimited": false,
        "priorityData": true,
        "hotspotGb": 10,
        "billingCycle": "12-Month Prepay",
        "lineMonthlyUsd": [
          25,
          50,
          75,
          100,
          125
        ],
        "annualMonthlyPerLineUsd": 25,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 25
      },
      {
        "id": "attp-unlimited",
        "name": "Unlimited Monthly (Autopay)",
        "dataGb": 50,
        "isUnlimited": true,
        "priorityData": false,
        "hotspotGb": 5,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          40,
          70,
          100,
          120,
          140
        ],
        "annualMonthlyPerLineUsd": 40,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 40
      },
      {
        "id": "attp-unlimited-max",
        "name": "Unlimited MAX",
        "dataGb": 50,
        "isUnlimited": true,
        "priorityData": true,
        "hotspotGb": 25,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          55,
          90,
          120,
          140,
          170
        ],
        "annualMonthlyPerLineUsd": 55,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 55
      }
    ]
  },
  {
    "id": "t-mobile-prepaid",
    "name": "T-Mobile Prepaid",
    "networks": [
      "T-Mobile"
    ],
    "taxesIncluded": false,
    "estimatedTaxPct": 11,
    "promoCliffRisk": "Low",
    "tiers": [
      {
        "id": "tmp-connect-5gb",
        "name": "Connect 5GB",
        "dataGb": 5,
        "isUnlimited": false,
        "priorityData": true,
        "hotspotGb": 5,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          15,
          30,
          45,
          60,
          75
        ],
        "annualMonthlyPerLineUsd": 15,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 15
      },
      {
        "id": "tmp-connect-8gb",
        "name": "Connect 8GB",
        "dataGb": 8,
        "isUnlimited": false,
        "priorityData": true,
        "hotspotGb": 8,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          25,
          50,
          75,
          100,
          125
        ],
        "annualMonthlyPerLineUsd": 25,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 25
      },
      {
        "id": "tmp-unlimited",
        "name": "Simply Prepaid Unlimited",
        "dataGb": 50,
        "isUnlimited": true,
        "priorityData": true,
        "hotspotGb": 10,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          50,
          80,
          110,
          140,
          170
        ],
        "annualMonthlyPerLineUsd": 50,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 50
      }
    ]
  },
  {
    "id": "ultra-mobile",
    "name": "Ultra Mobile",
    "networks": [
      "T-Mobile"
    ],
    "taxesIncluded": false,
    "estimatedTaxPct": 12,
    "promoCliffRisk": "Medium",
    "tiers": [
      {
        "id": "ultra-4gb",
        "name": "4GB Plan (12-Mo Rate)",
        "dataGb": 4,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 4,
        "billingCycle": "12-Month Prepay",
        "lineMonthlyUsd": [
          15,
          30,
          45,
          60,
          75
        ],
        "annualMonthlyPerLineUsd": 15,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 15
      },
      {
        "id": "ultra-10gb",
        "name": "10GB Plan (12-Mo Rate)",
        "dataGb": 10,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 10,
        "billingCycle": "12-Month Prepay",
        "lineMonthlyUsd": [
          22,
          44,
          66,
          88,
          110
        ],
        "annualMonthlyPerLineUsd": 22,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 22
      },
      {
        "id": "ultra-unlimited",
        "name": "Unlimited (40GB High-Speed)",
        "dataGb": 40,
        "isUnlimited": true,
        "priorityData": false,
        "hotspotGb": 10,
        "billingCycle": "12-Month Prepay",
        "lineMonthlyUsd": [
          40,
          75,
          110,
          140,
          175
        ],
        "annualMonthlyPerLineUsd": 40,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 40
      }
    ]
  },
  {
    "id": "ting",
    "name": "Ting Mobile",
    "networks": [
      "Verizon",
      "T-Mobile"
    ],
    "taxesIncluded": false,
    "estimatedTaxPct": 13,
    "promoCliffRisk": "Low",
    "tiers": [
      {
        "id": "ting-flex-2gb",
        "name": "Flex (2GB Pooled)",
        "dataGb": 2,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 2,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          20,
          30,
          40,
          50,
          60
        ],
        "annualMonthlyPerLineUsd": 20,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 20
      },
      {
        "id": "ting-set-5",
        "name": "Set 5 (5GB)",
        "dataGb": 5,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 5,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          25,
          50,
          75,
          100,
          125
        ],
        "annualMonthlyPerLineUsd": 25,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 25
      },
      {
        "id": "ting-unlimited",
        "name": "Unlimited (22GB High-Speed)",
        "dataGb": 22,
        "isUnlimited": true,
        "priorityData": false,
        "hotspotGb": 12,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          45,
          90,
          135,
          180,
          225
        ],
        "annualMonthlyPerLineUsd": 45,
        "introMonths": 0,
        "introMonthlyPerLineUsd": 45
      }
    ]
  },
  {
    "id": "twigby",
    "name": "Twigby Mobile",
    "networks": [
      "Verizon"
    ],
    "taxesIncluded": false,
    "estimatedTaxPct": 12,
    "promoCliffRisk": "Medium",
    "tiers": [
      {
        "id": "twigby-2gb",
        "name": "2GB Plan",
        "dataGb": 2,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 2,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          15,
          30,
          45,
          60,
          75
        ],
        "annualMonthlyPerLineUsd": 15,
        "introMonths": 3,
        "introMonthlyPerLineUsd": 10
      },
      {
        "id": "twigby-5gb",
        "name": "5GB Plan",
        "dataGb": 5,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 5,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          20,
          40,
          60,
          80,
          100
        ],
        "annualMonthlyPerLineUsd": 20,
        "introMonths": 3,
        "introMonthlyPerLineUsd": 15
      },
      {
        "id": "twigby-10gb",
        "name": "10GB Plan",
        "dataGb": 10,
        "isUnlimited": false,
        "priorityData": false,
        "hotspotGb": 10,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          25,
          50,
          75,
          100,
          125
        ],
        "annualMonthlyPerLineUsd": 25,
        "introMonths": 3,
        "introMonthlyPerLineUsd": 20
      },
      {
        "id": "twigby-unlimited",
        "name": "Unlimited (20GB High-Speed)",
        "dataGb": 20,
        "isUnlimited": true,
        "priorityData": false,
        "hotspotGb": 20,
        "billingCycle": "Monthly",
        "lineMonthlyUsd": [
          35,
          70,
          105,
          140,
          175
        ],
        "annualMonthlyPerLineUsd": 35,
        "introMonths": 3,
        "introMonthlyPerLineUsd": 25
      }
    ]
  }
];

export const BROADBAND_BENCHMARKS: BroadbandProvider[] = [
  {
    "id": "xfinity",
    "name": "Xfinity Internet",
    "technology": "Cable (DOCSIS 3.1)",
    "routerRentalMonthlyUsd": 15,
    "oneTimeHardwareUsd": 0,
    "byoRouterAllowed": true,
    "dataCapGb": 1229,
    "unlimitedAddOnMonthlyUsd": 30,
    "tiers": [
      {
        "id": "xfinity-300",
        "name": "Connect More 300 Mbps",
        "downloadMbps": 300,
        "uploadMbps": 20,
        "introMonthlyUsd": 35,
        "introMonths": 12,
        "standardMonthlyUsd": 68,
        "equipmentIncluded": false
      },
      {
        "id": "xfinity-500",
        "name": "Fast 500 Mbps",
        "downloadMbps": 500,
        "uploadMbps": 20,
        "introMonthlyUsd": 50,
        "introMonths": 12,
        "standardMonthlyUsd": 88,
        "equipmentIncluded": false
      },
      {
        "id": "xfinity-1000",
        "name": "Gigabit 1000 Mbps",
        "downloadMbps": 1000,
        "uploadMbps": 35,
        "introMonthlyUsd": 65,
        "introMonths": 12,
        "standardMonthlyUsd": 112,
        "equipmentIncluded": false
      }
    ]
  },
  {
    "id": "att-fiber",
    "name": "AT&T Fiber",
    "technology": "Fiber (FTTH)",
    "routerRentalMonthlyUsd": 0,
    "oneTimeHardwareUsd": 0,
    "byoRouterAllowed": true,
    "dataCapGb": null,
    "unlimitedAddOnMonthlyUsd": 0,
    "tiers": [
      {
        "id": "attf-300",
        "name": "Internet 300",
        "downloadMbps": 300,
        "uploadMbps": 300,
        "introMonthlyUsd": 55,
        "introMonths": 12,
        "standardMonthlyUsd": 55,
        "equipmentIncluded": true
      },
      {
        "id": "attf-500",
        "name": "Internet 500",
        "downloadMbps": 500,
        "uploadMbps": 500,
        "introMonthlyUsd": 65,
        "introMonths": 12,
        "standardMonthlyUsd": 65,
        "equipmentIncluded": true
      },
      {
        "id": "attf-1000",
        "name": "Internet 1000 (1 Gig)",
        "downloadMbps": 1000,
        "uploadMbps": 1000,
        "introMonthlyUsd": 80,
        "introMonths": 12,
        "standardMonthlyUsd": 80,
        "equipmentIncluded": true
      }
    ]
  },
  {
    "id": "t-mobile-home-internet",
    "name": "T-Mobile 5G Home Internet",
    "technology": "5G Fixed Wireless (FWA)",
    "routerRentalMonthlyUsd": 0,
    "oneTimeHardwareUsd": 0,
    "byoRouterAllowed": false,
    "dataCapGb": null,
    "unlimitedAddOnMonthlyUsd": 0,
    "tiers": [
      {
        "id": "tmhi-rely",
        "name": "Rely Home Internet",
        "downloadMbps": 245,
        "uploadMbps": 25,
        "introMonthlyUsd": 50,
        "introMonths": 12,
        "standardMonthlyUsd": 50,
        "equipmentIncluded": true
      },
      {
        "id": "tmhi-amplified",
        "name": "Amplified Home Internet",
        "downloadMbps": 315,
        "uploadMbps": 35,
        "introMonthlyUsd": 60,
        "introMonths": 12,
        "standardMonthlyUsd": 60,
        "equipmentIncluded": true
      },
      {
        "id": "tmhi-all-in",
        "name": "All-In Home Internet (Mesh + Perks)",
        "downloadMbps": 315,
        "uploadMbps": 35,
        "introMonthlyUsd": 70,
        "introMonths": 12,
        "standardMonthlyUsd": 70,
        "equipmentIncluded": true
      }
    ]
  },
  {
    "id": "verizon-fios",
    "name": "Verizon Fios",
    "technology": "Fiber (FTTH)",
    "routerRentalMonthlyUsd": 0,
    "oneTimeHardwareUsd": 0,
    "byoRouterAllowed": true,
    "dataCapGb": null,
    "unlimitedAddOnMonthlyUsd": 0,
    "tiers": [
      {
        "id": "fios-300",
        "name": "Fios 300 Mbps",
        "downloadMbps": 300,
        "uploadMbps": 300,
        "introMonthlyUsd": 49.99,
        "introMonths": 12,
        "standardMonthlyUsd": 49.99,
        "equipmentIncluded": true
      },
      {
        "id": "fios-500",
        "name": "Fios 500 Mbps",
        "downloadMbps": 500,
        "uploadMbps": 500,
        "introMonthlyUsd": 69.99,
        "introMonths": 12,
        "standardMonthlyUsd": 69.99,
        "equipmentIncluded": true
      },
      {
        "id": "fios-1gig",
        "name": "Fios 1 Gig",
        "downloadMbps": 940,
        "uploadMbps": 880,
        "introMonthlyUsd": 89.99,
        "introMonths": 12,
        "standardMonthlyUsd": 89.99,
        "equipmentIncluded": true
      }
    ]
  },
  {
    "id": "verizon-5g-home",
    "name": "Verizon 5G Home Internet",
    "technology": "5G Fixed Wireless (FWA)",
    "routerRentalMonthlyUsd": 0,
    "oneTimeHardwareUsd": 0,
    "byoRouterAllowed": false,
    "dataCapGb": null,
    "unlimitedAddOnMonthlyUsd": 0,
    "tiers": [
      {
        "id": "v5g-home",
        "name": "5G Home (Up to 100 Mbps)",
        "downloadMbps": 100,
        "uploadMbps": 15,
        "introMonthlyUsd": 50,
        "introMonths": 12,
        "standardMonthlyUsd": 50,
        "equipmentIncluded": true
      },
      {
        "id": "v5g-home-plus",
        "name": "5G Home Plus (Up to 300 Mbps)",
        "downloadMbps": 300,
        "uploadMbps": 25,
        "introMonthlyUsd": 70,
        "introMonths": 12,
        "standardMonthlyUsd": 70,
        "equipmentIncluded": true
      }
    ]
  },
  {
    "id": "spectrum",
    "name": "Spectrum Internet",
    "technology": "Cable (DOCSIS 3.1)",
    "routerRentalMonthlyUsd": 10,
    "oneTimeHardwareUsd": 0,
    "byoRouterAllowed": true,
    "dataCapGb": null,
    "unlimitedAddOnMonthlyUsd": 0,
    "tiers": [
      {
        "id": "spectrum-500",
        "name": "Internet Premier (500 Mbps)",
        "downloadMbps": 500,
        "uploadMbps": 20,
        "introMonthlyUsd": 50,
        "introMonths": 12,
        "standardMonthlyUsd": 85,
        "equipmentIncluded": false
      },
      {
        "id": "spectrum-1000",
        "name": "Internet Gig (1000 Mbps)",
        "downloadMbps": 1000,
        "uploadMbps": 35,
        "introMonthlyUsd": 70,
        "introMonths": 12,
        "standardMonthlyUsd": 105,
        "equipmentIncluded": false
      }
    ]
  },
  {
    "id": "starlink",
    "name": "Starlink Residential",
    "technology": "Low-Earth Orbit Satellite (LEO)",
    "routerRentalMonthlyUsd": 0,
    "oneTimeHardwareUsd": 349,
    "byoRouterAllowed": true,
    "dataCapGb": null,
    "unlimitedAddOnMonthlyUsd": 0,
    "tiers": [
      {
        "id": "starlink-lite",
        "name": "Residential Lite (Eligible Areas)",
        "downloadMbps": 100,
        "uploadMbps": 15,
        "introMonthlyUsd": 80,
        "introMonths": 12,
        "standardMonthlyUsd": 80,
        "equipmentIncluded": true
      },
      {
        "id": "starlink-residential",
        "name": "Residential Standard",
        "downloadMbps": 200,
        "uploadMbps": 25,
        "introMonthlyUsd": 120,
        "introMonths": 12,
        "standardMonthlyUsd": 120,
        "equipmentIncluded": true
      }
    ]
  },
  {
    "id": "google-fiber",
    "name": "Google Fiber (GFiber)",
    "technology": "Fiber (FTTH)",
    "routerRentalMonthlyUsd": 0,
    "oneTimeHardwareUsd": 0,
    "byoRouterAllowed": true,
    "dataCapGb": null,
    "unlimitedAddOnMonthlyUsd": 0,
    "tiers": [
      {
        "id": "gfiber-1gig",
        "name": "1 Gig",
        "downloadMbps": 1000,
        "uploadMbps": 1000,
        "introMonthlyUsd": 70,
        "introMonths": 12,
        "standardMonthlyUsd": 70,
        "equipmentIncluded": true
      },
      {
        "id": "gfiber-3gig",
        "name": "3 Gig",
        "downloadMbps": 3000,
        "uploadMbps": 3000,
        "introMonthlyUsd": 100,
        "introMonths": 12,
        "standardMonthlyUsd": 100,
        "equipmentIncluded": true
      },
      {
        "id": "gfiber-8gig",
        "name": "8 Gig",
        "downloadMbps": 8000,
        "uploadMbps": 8000,
        "introMonthlyUsd": 150,
        "introMonths": 12,
        "standardMonthlyUsd": 150,
        "equipmentIncluded": true
      }
    ]
  },
  {
    "id": "frontier-fiber",
    "name": "Frontier Fiber",
    "technology": "Fiber (FTTH)",
    "routerRentalMonthlyUsd": 0,
    "oneTimeHardwareUsd": 0,
    "byoRouterAllowed": true,
    "dataCapGb": null,
    "unlimitedAddOnMonthlyUsd": 0,
    "tiers": [
      {
        "id": "frontier-500",
        "name": "Fiber 500",
        "downloadMbps": 500,
        "uploadMbps": 500,
        "introMonthlyUsd": 44.99,
        "introMonths": 12,
        "standardMonthlyUsd": 54.99,
        "equipmentIncluded": true
      },
      {
        "id": "frontier-1gig",
        "name": "Fiber 1 Gig",
        "downloadMbps": 1000,
        "uploadMbps": 1000,
        "introMonthlyUsd": 64.99,
        "introMonths": 12,
        "standardMonthlyUsd": 74.99,
        "equipmentIncluded": true
      },
      {
        "id": "frontier-2gig",
        "name": "Fiber 2 Gig",
        "downloadMbps": 2000,
        "uploadMbps": 2000,
        "introMonthlyUsd": 99.99,
        "introMonths": 12,
        "standardMonthlyUsd": 109.99,
        "equipmentIncluded": true
      },
      {
        "id": "frontier-5gig",
        "name": "Fiber 5 Gig",
        "downloadMbps": 5000,
        "uploadMbps": 5000,
        "introMonthlyUsd": 129.99,
        "introMonths": 12,
        "standardMonthlyUsd": 139.99,
        "equipmentIncluded": true
      }
    ]
  }
];

export const LIVE_TV_BENCHMARKS: LiveTvService[] = [
  {
    "id": "youtube-tv",
    "name": "YouTube TV",
    "monthlyUsd": 82.99,
    "hiddenRegionalSportsFeeUsd": 0,
    "effectiveMonthlyUsd": 82.99,
    "simultaneousStreams": 3,
    "extraStreamsAddOnUsd": 9.99,
    "hasRegionalSportsNetworks": false
  },
  {
    "id": "hulu-live-tv",
    "name": "Hulu + Live TV",
    "monthlyUsd": 82.99,
    "hiddenRegionalSportsFeeUsd": 0,
    "effectiveMonthlyUsd": 82.99,
    "simultaneousStreams": 2,
    "extraStreamsAddOnUsd": 9.99,
    "hasRegionalSportsNetworks": false
  },
  {
    "id": "sling-tv",
    "name": "Sling TV (Orange / Blue)",
    "monthlyUsd": 45.99,
    "hiddenRegionalSportsFeeUsd": 0,
    "effectiveMonthlyUsd": 45.99,
    "orangePlusBlueMonthlyUsd": 60.99,
    "simultaneousStreams": 1,
    "extraStreamsAddOnUsd": 0,
    "hasRegionalSportsNetworks": false
  },
  {
    "id": "fubo",
    "name": "Fubo Pro",
    "monthlyUsd": 84.99,
    "hiddenRegionalSportsFeeUsd": 14.99,
    "effectiveMonthlyUsd": 99.98,
    "simultaneousStreams": 10,
    "extraStreamsAddOnUsd": 0,
    "hasRegionalSportsNetworks": true
  },
  {
    "id": "philo",
    "name": "Philo",
    "monthlyUsd": 28,
    "hiddenRegionalSportsFeeUsd": 0,
    "effectiveMonthlyUsd": 28,
    "simultaneousStreams": 3,
    "extraStreamsAddOnUsd": 0,
    "hasRegionalSportsNetworks": false
  },
  {
    "id": "directv-stream",
    "name": "DIRECTV STREAM (Choice)",
    "monthlyUsd": 114.99,
    "hiddenRegionalSportsFeeUsd": 0,
    "effectiveMonthlyUsd": 114.99,
    "simultaneousStreams": 20,
    "extraStreamsAddOnUsd": 0,
    "hasRegionalSportsNetworks": true
  }
];

export const ROAMING_DESTINATIONS_28: RoamingDestination[] = [
  {
    "slug": "japan",
    "name": "Japan",
    "region": "Asia-Pacific",
    "isoCode": "JP",
    "localNetworks": "NTT Docomo · KDDI au · SoftBank 5G",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8.5,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 18,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 11,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 15,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 7.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 15.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 17,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "europe",
    "name": "Europe (30+ Countries)",
    "region": "Europe Regional",
    "isoCode": "EU",
    "localNetworks": "Orange · Vodafone · O2 · Telekom · TIM",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 13,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 37,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 12,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 18,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 12.49,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 34.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 16,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "uk",
    "name": "United Kingdom",
    "region": "Europe",
    "isoCode": "GB",
    "localNetworks": "EE 5G · Vodafone UK · Three · O2",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 10,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 22.5,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 11,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 16,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 19.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 14,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "mexico",
    "name": "Mexico",
    "region": "North America",
    "isoCode": "MX",
    "localNetworks": "Telcel 5G · AT&T Mexico · Movistar",
    "carrierRoaming": {
      "attDayPassUsd": 0,
      "attExtraLineUsd": 0,
      "attCycleCapDays": 10,
      "attIncluded": true,
      "verizonTravelPassUsd": 0,
      "verizonIncluded": true,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 15,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 32,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 15,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 23,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 12.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 28.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 13,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 24,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "canada",
    "name": "Canada",
    "region": "North America",
    "isoCode": "CA",
    "localNetworks": "Bell 5G · Rogers · Telus",
    "carrierRoaming": {
      "attDayPassUsd": 0,
      "attExtraLineUsd": 0,
      "attCycleCapDays": 10,
      "attIncluded": true,
      "verizonTravelPassUsd": 0,
      "verizonIncluded": true,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 11.5,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 35,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 14,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 21,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 11.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 29.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 14,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 26,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "italy",
    "name": "Italy",
    "region": "Europe",
    "isoCode": "IT",
    "localNetworks": "TIM 5G · Vodafone Italy · WindTre",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 18,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 10,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 15,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 7.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 16.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 14,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "france",
    "name": "France",
    "region": "Europe",
    "isoCode": "FR",
    "localNetworks": "Orange 5G · Bouygues Telecom · SFR",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 18.5,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 10,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 15,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 7.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 16.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 14,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "spain",
    "name": "Spain",
    "region": "Europe",
    "isoCode": "ES",
    "localNetworks": "Movistar 5G · Orange Spain · Vodafone ES",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8.5,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 18,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 10,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 14,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 7.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 15.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 14,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "germany",
    "name": "Germany",
    "region": "Europe",
    "isoCode": "DE",
    "localNetworks": "Deutsche Telekom 5G · Vodafone DE · O2",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9.5,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 21,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 11,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 16,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 19.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 15,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "south-korea",
    "name": "South Korea",
    "region": "Asia-Pacific",
    "isoCode": "KR",
    "localNetworks": "SK Telecom 5G · KT · LG U+",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 11,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 24,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 12,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 18,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 21.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 10,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 19,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "thailand",
    "name": "Thailand",
    "region": "Asia-Pacific",
    "isoCode": "TH",
    "localNetworks": "AIS 5G · TrueMove H · dtac",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 15,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 9,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 13,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 6.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 12.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 16,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "australia",
    "name": "Australia",
    "region": "Oceania",
    "isoCode": "AU",
    "localNetworks": "Telstra 5G · Optus · Vodafone AU",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 20,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 11,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 17,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 18.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 10,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 18,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "greece",
    "name": "Greece",
    "region": "Europe",
    "isoCode": "GR",
    "localNetworks": "COSMOTE 5G · Vodafone GR · Nova",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 10,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 22,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 11,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 17,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 19.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 16,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "portugal",
    "name": "Portugal",
    "region": "Europe",
    "isoCode": "PT",
    "localNetworks": "MEO 5G · Vodafone PT · NOS",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 18,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 10,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 15,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 7.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 16.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 14,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "switzerland",
    "name": "Switzerland",
    "region": "Europe",
    "isoCode": "CH",
    "localNetworks": "Swisscom 5G · Sunrise · Salt",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9.5,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 22,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 11,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 17,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 19.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 16,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "ireland",
    "name": "Ireland",
    "region": "Europe",
    "isoCode": "IE",
    "localNetworks": "Vodafone IE 5G · Three IE · Eir",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9.5,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 21,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 11,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 17,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 19.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 15,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "netherlands",
    "name": "Netherlands",
    "region": "Europe",
    "isoCode": "NL",
    "localNetworks": "KPN 5G · Odido · Vodafone NL",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 20,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 10.5,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 16,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8.49,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 18.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 15,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "costa-rica",
    "name": "Costa Rica",
    "region": "Central America",
    "isoCode": "CR",
    "localNetworks": "Kölbi (ICE) · Liberty · Claro",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 19,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 38,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 21,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 34,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 17.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 35.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 20,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 36,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 36.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 54.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "brazil",
    "name": "Brazil",
    "region": "South America",
    "isoCode": "BR",
    "localNetworks": "Vivo 5G · Claro BR · TIM",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 13,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 29,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 14,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 24,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 11.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 26.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 14,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 26,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 34.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 50.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "caribbean",
    "name": "Caribbean (Multi-Island)",
    "region": "Caribbean",
    "isoCode": "CB",
    "localNetworks": "Digicel · Flow · Claro",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 24,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 52,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 26,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 48,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 21.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 46.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 24,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 44,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 42.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 64.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "turkey",
    "name": "Turkey",
    "region": "Europe / Middle East",
    "isoCode": "TR",
    "localNetworks": "Turkcell 5G · Vodafone TR · Türk Telekom",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 18,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 9,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 14,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 7.49,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 15.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 16,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "singapore",
    "name": "Singapore",
    "region": "Asia-Pacific",
    "isoCode": "SG",
    "localNetworks": "Singtel 5G · StarHub · M1",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 7.5,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 15,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 8.5,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 12,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 6.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 12.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 14,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "vietnam",
    "name": "Vietnam",
    "region": "Asia-Pacific",
    "isoCode": "VN",
    "localNetworks": "Viettel 5G · Vinaphone · MobiFone",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 17,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 9.5,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 14,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 7.49,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 14.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 16,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "indonesia",
    "name": "Indonesia (Bali)",
    "region": "Asia-Pacific",
    "isoCode": "ID",
    "localNetworks": "Telkomsel 5G · Indosat Ooredoo · XL Axiata",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 19,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 10,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 15,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 7.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 16.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 17,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "china",
    "name": "China",
    "region": "Asia-Pacific",
    "isoCode": "CN",
    "localNetworks": "China Mobile 5G · China Unicom · China Telecom",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9.5,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 22,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 11,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 17,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 18.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 10,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 19,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 32.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 50.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "philippines",
    "name": "Philippines",
    "region": "Asia-Pacific",
    "isoCode": "PH",
    "localNetworks": "Globe 5G · Smart Communications · DITO",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9.5,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 21,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 10.5,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 17,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 18.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 10,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 19,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "new-zealand",
    "name": "New Zealand",
    "region": "Oceania",
    "isoCode": "NZ",
    "localNetworks": "Spark 5G · One NZ · 2degrees",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9.5,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 22,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 11,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 18,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 8.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 19.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 10,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 19,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 29.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 47.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  },
  {
    "slug": "uae",
    "name": "UAE (Dubai & Abu Dhabi)",
    "region": "Middle East",
    "isoCode": "AE",
    "localNetworks": "Etisalat (e&) 5G · du",
    "carrierRoaming": {
      "attDayPassUsd": 12,
      "attExtraLineUsd": 6,
      "attCycleCapDays": 10,
      "attIncluded": false,
      "verizonTravelPassUsd": 12,
      "verizonIncluded": false,
      "tmobileHighSpeedGbIncluded": 5,
      "tmobilePass10Day5GbUsd": 35
    },
    "esimOffers": [
      {
        "providerId": "airalo",
        "providerName": "Airalo",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 11,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 26,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "nomad",
        "providerName": "Nomad",
        "plan7dLabel": "5GB / 30 Days",
        "price7dUsd": 12.5,
        "data7dGb": 5,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 22,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "saily",
        "providerName": "Saily",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 9.99,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 23.99,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "ubigi",
        "providerName": "Ubigi",
        "plan7dLabel": "3GB / 30 Days",
        "price7dUsd": 13,
        "data7dGb": 3,
        "plan14dLabel": "10GB / 30 Days",
        "price14dUsd": 24,
        "data14dGb": 10,
        "hotspotAllowed": true
      },
      {
        "providerId": "holafly",
        "providerName": "Holafly",
        "plan7dLabel": "7 Days Unlimited",
        "price7dUsd": 34.9,
        "data7dGb": 999,
        "plan14dLabel": "14 Days Unlimited",
        "price14dUsd": 52.9,
        "data14dGb": 999,
        "hotspotAllowed": false
      }
    ]
  }
];
