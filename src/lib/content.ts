/**
 * Content for the personalized offer on the home page.
 *
 * The app uses a local map instead of the Delivery API, so it runs without a stack.
 * `null` (no active variant) shows the default content. Any other variant shows the
 * audience-targeted content; add entries to `byVariant` to give variants their own copy.
 */
export type OfferContent = {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  /** Where the call to action goes. */
  target: 'account' | 'trips';
  icon: 'star-outline' | 'cafe-outline';
};

export const defaultContent: OfferContent = {
  eyebrow: 'FlyStride Rewards',
  title: 'Earn miles on every trip',
  body: 'Join free for priority boarding, lounge discounts and bonus miles.',
  cta: 'Join now',
  target: 'account',
  icon: 'star-outline',
};

export const targetedContent: OfferContent = {
  eyebrow: 'Just for you',
  title: 'Your lounge pass is ready',
  body: 'As a FlyStride Rewards member, your trip to New York City includes lounge access at ORD.',
  cta: 'View trip',
  target: 'trips',
  icon: 'cafe-outline',
};

const byVariant: Record<string, OfferContent> = {};

export function contentFor(variant: string | null): OfferContent {
  if (variant === null) return defaultContent;
  return byVariant[variant] ?? targetedContent;
}
