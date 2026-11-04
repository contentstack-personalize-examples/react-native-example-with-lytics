# Personalize example - React Native with Lytics

React Native (Expo) app to demo Personalize targeting with Lytics audiences resolved **server-side**: no Lytics JS Tag, no `seerid` cookie. The same code runs in the browser and on a phone (Expo Go).

The app is a fictional airline, Nimbus Air. A presenter panel next to the app shows what happens at each step: the Lytics ID, the Personalize user UID, Lytics segment membership, the active variant, and the time from the Lytics event to the variant change.

| Web | Phone width |
|---|---|
| ![The app in the browser, showing the default content and the presenter panel](docs/screenshots/web-default-variant.png) | ![The app at phone width, showing the default content](docs/screenshots/phone-default-variant.png) |

## How it works

1. The user signs in with a Lytics identity (by default an email address).
2. The app fetches the Personalize manifest through the [Personalize Edge SDK](https://www.npmjs.com/package/@contentstack/personalize-edge-sdk), passing `lyticsIdField` / `lyticsIdValue`. The SDK sends them as the `X-Lytics-Id-Field` / `X-Lytics-Id-Value` headers, and the edge looks up the user's Lytics audiences itself.
3. The app stores the `X-CS-Personalize-User-Uid` the edge returns (AsyncStorage on a phone, localStorage on web) and sends it on every later request.
4. **Join audience** sends a Lytics event that puts the user into the segment. The app then polls the manifest until the variant changes, and shows how long that took.

The two Lytics calls go straight to Lytics and need no API key:

| Call | Endpoint |
|---|---|
| Send an event | `POST {LYTICS_API_URL}/c/{ACCOUNT_ID}/{STREAM}` (form-encoded, like the JS Tag) |
| Read segment membership | `GET {LYTICS_API_URL}/api/me/{ACCOUNT_ID}/{ID_FIELD}/{ID}?segments=true` |

Targeting applies from the second manifest request onward: the first request after the event starts the edge's Lytics refresh, and a later one reads the result. The app's polling covers this.

## Setting up Lytics and Personalize

You need:

- A Lytics account, and a segment that the join event puts a user into. Mark the segment as **API accessible** in Lytics, or it won't show in the presenter panel.
- A Personalize project connected to that Lytics account, with server-side Lytics audiences enabled.
- An experience whose audience is that Lytics segment, with a variant for it.

## Getting Started

First, add the environment variables by creating a `.env` file. You can copy the `.env.example` file to get a list of the expected environment variables.

```bash
$ cp .env.example .env
```

| Variable | Required | What it is |
|---|---|---|
| `EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_PROJECT_UID` | Yes | The Personalize project UID |
| `EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EDGE_API_URL` | No | The Personalize Edge API for your region. Default `https://personalize-edge.contentstack.com` |
| `EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EXPERIENCE_SHORT_UID` | Yes | Short UID of the experience that targets the Lytics segment |
| `EXPO_PUBLIC_LYTICS_ACCOUNT_ID` | Yes | The Lytics account ID |
| `EXPO_PUBLIC_LYTICS_API_URL` | No | The Lytics API host. Default `https://api.lytics.io` |
| `EXPO_PUBLIC_LYTICS_COLLECT_STREAM` | No | The stream events are sent to. Default `default` |
| `EXPO_PUBLIC_LYTICS_ID_FIELD` | No | The identity field. Default `email` |
| `EXPO_PUBLIC_LYTICS_SEGMENT` | No | The segment's slug, shown as "In segment" in the presenter panel |
| `EXPO_PUBLIC_LYTICS_JOIN_EVENT` | Yes | A JSON object: the event fields that put a user into the segment. The identity field is added for you |
| `EXPO_PUBLIC_LYTICS_LEAVE_EVENT` | No | A JSON object: the event fields that take a user out of the segment. Leave it empty to hide **Leave audience** |
| `EXPO_PUBLIC_POLL_INTERVAL_MS` / `EXPO_PUBLIC_POLL_TIMEOUT_MS` | No | How often to poll after an event, and for how long. Defaults `1500` and `60000` |

Expo builds every `EXPO_PUBLIC_*` value into the app, so never put a secret in `.env`. The demo needs no API keys or tokens. `.env` is gitignored.

Then, install the dependencies:

```bash
$ npm install
```

### Run in the browser

```bash
$ npm run web
```

Open [http://localhost:8081](http://localhost:8081). Use a clean browser profile (a private window works): a `cs-lytics-audiences` cookie from a Lytics JS Tag site makes the SDK send `X-Live-Attributes`, which takes priority over the server-side lookup. The presenter panel warns you if it finds that cookie.

### Run on a phone

Install **Expo Go** from the App Store or Google Play, then:

```bash
$ npm start
```

Scan the QR code with the camera (iOS) or with Expo Go (Android). The phone needs to reach your computer on the same network. If it can't, use `npx expo start --tunnel`.

After you change `.env`, restart Expo with `npx expo start --clear` so the new values are built in.

## Running the demo

See [DEMO-SCRIPT.md](DEMO-SCRIPT.md) for a 3–5 minute talk track.

1. **Sign in.** A new demo identity is filled in, so Lytics has never seen the user. The home screen shows the default content.
2. **Join audience.** The app sends the join event and polls. When the edge sees the segment membership, the targeted content appears, and the panel shows the time it took.
3. **Leave audience** (if configured) brings the default content back.
4. **Reset user** forgets the user (stored IDs and cookies) and returns to sign-in with a new identity.

## Resetting demo state

- **Reset user** in the presenter panel starts again as a new user. Use it before each run.
- To clear everything on web, clear the site data for `localhost:8081`. On a phone, close and reopen the project in Expo Go, then press **Reset user**.
- Old demo users stay in Lytics. They don't affect a new run, because each run uses a new identity.

## Troubleshooting

| What you see | Likely cause |
|---|---|
| "The demo is not configured" | `.env` is missing a required value, or a JSON value is invalid. The screen lists which |
| "Lytics dropped the event: Blocked User Agent" | Lytics filters events from some clients, such as headless browsers. Run the demo in a normal browser or Expo Go |
| The timer says "no change after 60.0 s" | The join event doesn't match the segment's rule, the segment isn't the experience's audience, or the event was dropped. On web, Lytics hides why it dropped an event, so check the user in Lytics |
| Lytics membership shows "no API-accessible segments" after joining | The segment isn't marked as API accessible in Lytics |

## Scripts

```bash
$ npm test          # unit tests
$ npm run typecheck # TypeScript
```
