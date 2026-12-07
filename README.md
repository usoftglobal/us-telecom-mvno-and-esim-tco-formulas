# US Telecom, MVNO, Broadband & 28-Country eSIM TCO Formulas

Zero-dependency TypeScript pricing engine for modeling real out-of-pocket US telecom costs—eliminating headline sticker-price distortions across **home broadband promo cliffs**, **MVNO tax-inclusive vs. tax-excluded plans**, **Live TV Regional Sports Network (RSN) fees**, and **international eSIM `$/GB` normalization**.

Open-source formula core behind [PlanBillChart](https://planbillchart.com/) and its [Methodology](https://planbillchart.com/methodology).

---

## 1. 24-Month Home Broadband Promo-Cliff & Hardware Amortization

ISP landing pages advertise 12-month promotional rates while omitting Year-2 standard-rate cliffs, modem/router rentals, metered data-cap overages, and upfront satellite dish hardware.

```text
combinedAddonFee = (provider === "xfinity" && needUnlimited)
  ? unlimitedAddOnMonthlyUsd                     // xFi Complete ($30/mo) bundles the $15 gateway
  : monthlyEquipmentFeeUsd + monthlyUnlimitedDataFeeUsd + monthlyDataOverageUsd

total24MonthUsd = oneTimeHardwareUsd
  + (introMonthlyUsd + combinedAddonFee) × introMonths
  + (standardMonthlyUsd + combinedAddonFee) × (24 - introMonths)

effectiveMonthlyAvgUsd = total24MonthUsd / 24
```

### Example: Satellite Hardware vs. Fixed 5G vs. Cable Promo Cliff
- **Starlink Residential**: `$120/mo × 24 + $349` hardware kit = **`$3,229`** (`$134.54/mo` effective; `$14.54/mo` hardware amortization).
- **T-Mobile 5G Home Internet (Rely)**: `$50/mo × 24 + $0` hardware = **`$1,200`** (`$50.00/mo` effective).
- **Xfinity Fast 500 Mbps (with xFi Complete Unlimited)**: `($50 + $30) × 12 + ($88 + $30) × 12` = **`$2,376`** (`$99.00/mo` effective; `+$38/mo` Year-2 cliff).

Explore interactive ISP and 5G comparisons on the [Home Internet Bill Calculator](https://planbillchart.com/internet) and the [Starlink vs. T-Mobile Home Internet breakdown](https://planbillchart.com/compare/starlink-vs-t-mobile-home-internet).

---

## 2. Multi-Line MVNO Tax-Inclusive vs. Tax-Excluded Math

US wireless taxes, federal/state USF surcharges, and E911 recovery fees average **16.5%** on Big 3 postpaid lines (AT&T / Verizon) and **10.5%–14.5%** on tax-excluded MVNOs (Mint Mobile, Consumer Cellular, Tello), whereas tax-inclusive carriers (US Mobile, Visible, Cricket, Metro, T-Mobile Go5G Plus) bake all fees into the quoted rate.

```text
annualBaseUsd =
  useAnnualPrepay ? min(annualMonthlyPerLineUsd × 12 × lines, regularMonthly × 12)
  : introMonths > 0 ? (introMonthlyPerLineUsd × lines × introMonths) + regularMonthly × (12 - introMonths)
  : regularMonthly × 12

annualTaxUsd         = taxesIncluded ? 0 : annualBaseUsd × (estimatedTaxPct / 100)
annualOutOfPocketUsd = annualBaseUsd + annualTaxUsd
```

Comparing two `$25/mo` plans without tax normalization hides a `~$36–$44/line/year` spread.

---

## 3. Live TV Cord-Cutting & Hidden RSN Fees

Streaming bundles can still hide cable-style surcharges—most notably Regional Sports Network (RSN) fees (`+$14.99/mo` on Fubo Pro, turning an `$84.99` headline into `$99.98/mo` before tax) or forced package combinations (Sling Orange + Blue at `$60.99/mo` to get both ESPN and NFL/local channels).

```text
effectiveMonthlyUsd = baseMonthlyUsd + hiddenRegionalSportsFeeUsd + extraStreamsAddOnUsd
annualSavingsVsCableUsd = (avgCableTvMonthlyUsd × 12) - (effectiveMonthlyUsd × 12)
```

Compare live streaming services against the `$142/mo` US cable TV benchmark on the [Cord-Cutting Live TV Calculator](https://planbillchart.com/cord-cutting).

---

## 4. 28-Country Travel eSIM `$/GB` Normalizer & Carrier Roaming Math

Includes verified 7-day and 14-day eSIM pricing across **28 international destinations** (Airalo, Nomad, Saily, Ubigi, Holafly) alongside US carrier roaming pass formulas:

- **AT&T International Day Pass**: `min(days, 10) × ($12 + $6 × (lines - 1))` (capped at 10 billed days per cycle; `$0` in Canada/Mexico).
- **Verizon TravelPass**: `days × $12 × lines` (`$0` in Canada/Mexico).
- **T-Mobile Go5G Plus**: `$0` for light usage (`<= 5 GB`), `$35/line` (10-day 5GB pass), or `$50/line` (30-day 15GB pass).
- **Fixed-Data eSIM `$/GB`**: `priceUsd / dataGb` (with unlimited FUP plans like Holafly normalized to `$/day`).

See full destination breakdowns at the [International Roaming & eSIM Hub](https://planbillchart.com/roaming) and [Japan Travel eSIM & Roaming Guide](https://planbillchart.com/roaming/japan).

---

## Usage

Runs natively on Node.js 22.6+ / Node 24+ with zero dependencies:

```ts
import {
  BROADBAND_BENCHMARKS,
  ROAMING_DESTINATIONS_28,
  calculateBroadband24MonthBill,
  calculateRoamingTripCosts,
  normalizeEsimCostPerGb,
} from "./src/index.ts";

const starlink = BROADBAND_BENCHMARKS.find((p) => p.id === "starlink")!;
const starlink24Mo = calculateBroadband24MonthBill(starlink, starlink.tiers[1], {
  bringOwnRouter: false,
  needUnlimitedData: true,
});
// total24MonthUsd: 3229, effectiveMonthlyAvgUsd: 134.54, amortizedHardwareMonthlyUsd: 14.54

const japan = ROAMING_DESTINATIONS_28.find((d) => d.slug === "japan")!;
const trip = calculateRoamingTripCosts(japan, 10, 2, "standard");
const perGb = normalizeEsimCostPerGb(japan, "14d");
```

Run the verification demo:

```bash
node examples/demo.ts
```

## License

MIT © 2026 usoftglobal
