/**
 * Home screen content for the fictional airline FlyStride.
 *
 * The demo uses a local map instead of the Delivery API, so it runs without a stack.
 * `null` (no active variant) shows the default content. Any other variant shows the
 * audience-targeted content; add entries to `byVariant` to give variants their own copy.
 */
export type HeroContent = {
  badge: string;
  title: string;
  body: string;
  cta: string;
  accent: string;
};

export const defaultContent: HeroContent = {
  badge: 'Welcome aboard',
  title: 'Fly further with FlyStride',
  body: 'Book early and save on flights to 120 destinations.',
  cta: 'Search flights',
  accent: '#3a6ea5',
};

export const targetedContent: HeroContent = {
  badge: 'Just for you',
  title: 'Your lounge pass is ready',
  body: 'As a FlyStride Rewards member, your next trip includes lounge access and priority boarding.',
  cta: 'Claim your perks',
  accent: '#b5651d',
};

const byVariant: Record<string, HeroContent> = {};

export function contentFor(variant: string | null): HeroContent {
  if (variant === null) return defaultContent;
  return byVariant[variant] ?? targetedContent;
}
