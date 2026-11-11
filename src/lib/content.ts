/**
 * The app's content, from Contentstack. Every screen's copy and the sample trip are entries:
 *
 * - `navigation`, `sign_in_screen`: loaded at launch, before the user signs in.
 * - `home_screen` (with its `upcoming_trip` reference), `trip_screen`, `account_screen`: loaded
 *   after sign-in, with the variant aliases from the Personalize manifest.
 *
 * The Delivery API returns the entry variant for the user's experiences (for example the
 * FlyStride Rewards members' offer on the home screen), or the base entry. The app has no
 * per-variant code: change the content or add experiences in Contentstack, and the app shows them.
 *
 * This calls the Delivery API with `fetch` rather than `@contentstack/delivery-sdk`, whose HTTP
 * layer imports Node's `http` module, which React Native can't bundle. The request is the same
 * one the SDK makes for `entry().variants(aliases).find()`.
 */
import type { AppConfig } from './config';

const ICONS = [
  'star-outline',
  'cafe-outline',
  'airplane-outline',
  'gift-outline',
  'qr-code-outline',
  'briefcase-outline',
  'options-outline',
  'shield-checkmark-outline',
  'information-circle-outline',
] as const;
export type IconName = (typeof ICONS)[number];

const CTA_TARGETS = ['account', 'trips'] as const;

export type Navigation = {
  brandName: string;
  homeTab: string;
  tripsTab: string;
  accountTab: string;
  tripScreenTitle: string;
  accountScreenTitle: string;
};

export type SignInContent = {
  heading: string;
  subheading: string;
  emailLabel: string;
  emailPlaceholder: string;
  buttonLabel: string;
};

export type Trip = {
  date: string;
  fromCity: string;
  fromCode: string;
  toCity: string;
  toCode: string;
  flight: string;
  status: string;
  boarding: string;
  departs: string;
  arrives: string;
  gate: string;
  arrivalGate: string;
  duration: string;
  checkInStatus: string;
  travelers: { name: string; seat: string }[];
};

export type OfferContent = {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  /** Where the call to action goes. */
  target: (typeof CTA_TARGETS)[number];
  icon: IconName;
};

export type HomeContent = {
  trip: Trip | null;
  boardTimeLabel: string;
  gateLabel: string;
  quickActions: { label: string; icon: IconName }[];
  offer: OfferContent;
  sectionHeading: string;
  tiles: { title: string; icon: IconName }[];
};

export type TripScreenContent = {
  routeConnector: string;
  boardingLabel: string;
  gateLabel: string;
  departsLabel: string;
  arrivesLabel: string;
  arrivalGateLabel: string;
  durationLabel: string;
  flightStatusLink: string;
  travelersHeading: string;
  seatMapLink: string;
};

export type AccountContent = {
  greeting: string;
  memberStatus: string;
  nonMemberStatus: string;
  milesLabel: string;
  milesHint: string;
  miles: number | null;
  memberBenefits: string;
  joinPitch: string;
  joinButtonLabel: string;
  leaveButtonLabel: string;
  signOutLabel: string;
  errorMessage: string;
};

/** Content shown before sign-in. */
export type ShellContent = { navigation: Navigation; signIn: SignInContent };

/** Content shown after sign-in, personalized for the user. */
export type ScreensContent = { home: HomeContent; tripScreen: TripScreenContent; account: AccountContent };

type Entry = Record<string, unknown>;
type ContentConfig = Pick<AppConfig, 'stackApiKey' | 'deliveryToken' | 'environment' | 'deliveryApiHost'>;

const str = (e: Entry | undefined, key: string): string => (typeof e?.[key] === 'string' ? (e[key] as string) : '');
const list = (e: Entry | undefined, key: string): Entry[] => (Array.isArray(e?.[key]) ? (e[key] as Entry[]) : []);
const oneOf = <T extends string>(allowed: readonly T[], value: string, fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback;
const toIcon = (e: Entry) => oneOf(ICONS, str(e, 'icon'), 'information-circle-outline');

/** Fetches the first published entry of a content type. */
export async function fetchEntry(
  config: ContentConfig,
  contentType: string,
  { variantAliases = [], include = [] }: { variantAliases?: string[]; include?: string[] } = {},
  fetchImpl: typeof fetch = fetch,
): Promise<Entry> {
  const query = new URLSearchParams({ environment: config.environment });
  for (const field of include) query.append('include[]', field);
  const headers: Record<string, string> = {
    api_key: config.stackApiKey,
    access_token: config.deliveryToken,
  };
  // The entry variants to return, for example `cs_personalize_0_0`. Without it, the base entry.
  if (variantAliases.length > 0) headers['x-cs-variant-uid'] = variantAliases.join(',');

  const res = await fetchImpl(`https://${config.deliveryApiHost}/v3/content_types/${contentType}/entries?${query}`, {
    headers,
  });
  if (!res.ok) {
    throw new Error(`Contentstack Delivery API returned HTTP ${res.status} for ${contentType}`);
  }
  const body = (await res.json()) as { entries?: Entry[] };
  const entry = body.entries?.[0];
  if (!entry) {
    throw new Error(`No published ${contentType} entry in environment ${config.environment}`);
  }
  return entry;
}

export function toNavigation(e: Entry): Navigation {
  return {
    brandName: str(e, 'brand_name'),
    homeTab: str(e, 'home_tab_label'),
    tripsTab: str(e, 'trips_tab_label'),
    accountTab: str(e, 'account_tab_label'),
    tripScreenTitle: str(e, 'trip_screen_title'),
    accountScreenTitle: str(e, 'account_screen_title'),
  };
}

export function toSignIn(e: Entry): SignInContent {
  return {
    heading: str(e, 'heading'),
    subheading: str(e, 'subheading'),
    emailLabel: str(e, 'email_label'),
    emailPlaceholder: str(e, 'email_placeholder'),
    buttonLabel: str(e, 'button_label'),
  };
}

export function toTrip(e: Entry): Trip {
  return {
    date: str(e, 'date'),
    fromCity: str(e, 'from_city'),
    fromCode: str(e, 'from_code'),
    toCity: str(e, 'to_city'),
    toCode: str(e, 'to_code'),
    flight: str(e, 'flight'),
    status: str(e, 'status'),
    boarding: str(e, 'boarding'),
    departs: str(e, 'departs'),
    arrives: str(e, 'arrives'),
    gate: str(e, 'gate'),
    arrivalGate: str(e, 'arrival_gate'),
    duration: str(e, 'duration'),
    checkInStatus: str(e, 'check_in_status'),
    travelers: list(e, 'travelers').map((t) => ({ name: str(t, 'name'), seat: str(t, 'seat') })),
  };
}

export function toOfferContent(e: Entry): OfferContent {
  const offer = (e.offer ?? {}) as Entry;
  return {
    eyebrow: str(offer, 'eyebrow'),
    title: str(offer, 'heading'),
    body: str(offer, 'body'),
    cta: str(offer, 'cta_label'),
    target: oneOf(CTA_TARGETS, str(offer, 'cta_target'), 'account'),
    icon: oneOf(ICONS, str(offer, 'icon'), 'star-outline'),
  };
}

export function toHome(e: Entry): HomeContent {
  // `include[]=upcoming_trip` resolves the reference to the trip entry itself.
  const trip = list(e, 'upcoming_trip')[0];
  return {
    trip: trip ? toTrip(trip) : null,
    boardTimeLabel: str(e, 'board_time_label'),
    gateLabel: str(e, 'gate_label'),
    quickActions: list(e, 'quick_actions').map((a) => ({ label: str(a, 'label'), icon: toIcon(a) })),
    offer: toOfferContent(e),
    sectionHeading: str(e, 'section_heading'),
    tiles: list(e, 'tiles').map((t) => ({ title: str(t, 'title'), icon: toIcon(t) })),
  };
}

export function toTripScreen(e: Entry): TripScreenContent {
  return {
    routeConnector: str(e, 'route_connector'),
    boardingLabel: str(e, 'boarding_label'),
    gateLabel: str(e, 'gate_label'),
    departsLabel: str(e, 'departs_label'),
    arrivesLabel: str(e, 'arrives_label'),
    arrivalGateLabel: str(e, 'arrival_gate_label'),
    durationLabel: str(e, 'duration_label'),
    flightStatusLink: str(e, 'flight_status_link'),
    travelersHeading: str(e, 'travelers_heading'),
    seatMapLink: str(e, 'seat_map_link'),
  };
}

export function toAccount(e: Entry): AccountContent {
  return {
    greeting: str(e, 'greeting'),
    memberStatus: str(e, 'member_status'),
    nonMemberStatus: str(e, 'non_member_status'),
    milesLabel: str(e, 'miles_label'),
    milesHint: str(e, 'miles_hint'),
    miles: typeof e.miles === 'number' ? e.miles : null,
    memberBenefits: str(e, 'member_benefits'),
    joinPitch: str(e, 'join_pitch'),
    joinButtonLabel: str(e, 'join_button_label'),
    leaveButtonLabel: str(e, 'leave_button_label'),
    signOutLabel: str(e, 'sign_out_label'),
    errorMessage: str(e, 'error_message'),
  };
}

export async function fetchShellContent(config: ContentConfig): Promise<ShellContent> {
  const [navigation, signIn] = await Promise.all([
    fetchEntry(config, 'navigation'),
    fetchEntry(config, 'sign_in_screen'),
  ]);
  return { navigation: toNavigation(navigation), signIn: toSignIn(signIn) };
}

export async function fetchScreensContent(config: ContentConfig, variantAliases: string[]): Promise<ScreensContent> {
  const [home, tripScreen, account] = await Promise.all([
    fetchEntry(config, 'home_screen', { variantAliases, include: ['upcoming_trip'] }),
    fetchEntry(config, 'trip_screen', { variantAliases }),
    fetchEntry(config, 'account_screen', { variantAliases }),
  ]);
  return { home: toHome(home), tripScreen: toTripScreen(tripScreen), account: toAccount(account) };
}
