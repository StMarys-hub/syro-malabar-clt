/**
 * Git-Pinned Online Giving Provision (Tamper-Proof Security Policy).
 *
 * Per our 3-team security review, payment URLs and Zelle destinations stay
 * pinned in Git (requiring a 2-person reviewed commit to activate or change)
 * rather than being mutable in a live browser CMS—protecting the parish from
 * silent donation-link hijacking.
 *
 * When leadership approves a visitor giving processor or official Zelle address:
 *   1. Set `enabled: true`
 *   2. Fill in the verified provider URL or official `@stmarysyroclt.org` Zelle handle
 *   3. Review & merge with Vicar / Trustee sign-off.
 */
export interface ParishGivingProvision {
  enabled: boolean;
  headline: string;
  description: string;
  onlinePortalUrl: string | null;
  onlinePortalLabel: string;
  zelleEmail: string | null;
  zelleMemoHint: string;
}

export const PARISH_GIVING_PROVISION: Readonly<ParishGivingProvision> = {
  enabled: false,
  headline: 'Online Offertory & Visitor Giving',
  description:
    'Support our Holy Qurbana liturgy, faith formation, and charitable ministries online.',
  onlinePortalUrl: null,
  onlinePortalLabel: 'Give Online Securely',
  zelleEmail: null,
  zelleMemoHint: 'Include your family name or offering purpose in the memo.',
} as const;
