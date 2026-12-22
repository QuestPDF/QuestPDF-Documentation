/* The text of the pricing tier cards, rendered by PricingTiers.vue. The prices are in prices.ts and the checkout's
   price IDs in paddle.ts. Every claim here was checked against the license documents in
   theme/license/documents/sources: check a new one the same way. */

import { quoteMailFor, type LicenseType } from "../contactMails";

export type TierName = "community" | "professional" | "enterprise";

export interface TierCopy {
  /* stands where the amount would be, on the tier that has no price */
  freePrice?: string;
  /* beside the amount */
  priceNote?: string;
  /* under the price: what one price covers */
  unit: string;

  /* HTML; the rule a reader checks their own company against */
  description: string;
  /* opens the details of a tier that adds to the tier before it */
  inherits?: string;
  /* HTML; see fact() */
  details: string[];
  action: string;
  /* HTML; under a paid tier's button it answers what a buyer asks at the click; Enterprise's also names the other
     ways to buy */
  footnote: string;
}

export interface TiersCopy {
  title: string;
  tiers: Record<TierName, TierCopy>;
}

/* a bullet that opens with its fact, the rest under it (PricingTiers.vue sets the two on separate lines) */
const fact = (lead: string, text: string) => `<strong>${lead}</strong><span>${text}</span>`;

/* & is escaped for the attribute */
const quoteLink = (text: string, licenseType: LicenseType) =>
    `<a href="${quoteMailFor(licenseType).replace(/&/g, "&amp;")}">${text}</a>`;

export const tiersCopy: TiersCopy = {
  title: "Perpetual Licensing",
  tiers: {
    community: {
      freePrice: "Free",
      unit: "forever",
      description: "For individuals, open-source projects, qualifying charities, academic institutions, and companies under $1M in annual gross revenue.",
      details: [
        fact("Full feature set", "No watermarks and no page limits."),
        fact("Commercial use included", "Royalty-free in SaaS, desktop, and on-prem."),
        fact("Unlimited developers, apps, and servers", "No per-seat, per-server, or usage-based fees."),
        fact("No activation required", "No license keys or telemetry. Runs air-gapped."),
        fact("Source code on GitHub", "The full source, with community support."),
        fact("90 days to upgrade", "Once you pass $1M, with nothing owed for the past.")
      ],
      action: "Get Started",
      footnote: `Not sure you qualify? <a href="/license/guide.html">Check the eligibility rules</a>`
    },
    professional: {
      priceNote: "+ tax",
      unit: "per company, per year of updates",
      description: "For companies with annual gross revenue of $1M or more, as well as public-sector organizations and publicly traded companies.",
      inherits: "Everything in Community, plus:",
      details: [
        fact("One legal entity, any team size", "Includes an invoice and license certificate in your company's name."),
        fact("Perpetual license", "Stop renewing and keep every version released during your term."),
        fact("12 months of updates", "New features, bug fixes, and security updates."),
        fact("Direct email support", "For integration questions and bug reports."),
        fact("Same price at every renewal", "For as long as you keep renewing.")
      ],
      action: "Buy Professional",
      footnote: "Renews yearly at the same price. Cancel anytime and keep your versions. 30-day money-back guarantee."
    },
    /* The response time is a target in the license, with no remedy if it is missed: never "guaranteed". Every
       invoice is issued by Paddle, the Merchant of Record, so no line here says "direct invoicing". */
    enterprise: {
      priceNote: "+ tax",
      unit: "per corporate group, per year of updates",
      description: "For corporate groups, and for organizations requiring priority support, business continuity, or formal procurement.",
      inherits: "Everything in Professional, plus:",
      details: [
        fact("Every affiliate covered", "Parent, subsidiaries, sister companies, and the companies you acquire later."),
        fact("One-business-day response target", "For a first, substantive reply to every request."),
        fact("Priority fixes", "For critical issues, in out-of-cycle releases."),
        fact("12 months' end-of-life notice", "With critical fixes and migration help."),
        fact("Enterprise procurement", "Purchase orders, signed Order Forms, supplier onboarding, and multi-year terms.")
      ],
      action: "Buy Enterprise",
      footnote: `Paying by purchase order or invoice?<br>${quoteLink("Request a quote", "Enterprise")}, or order via your reseller`
    }
  }
};
