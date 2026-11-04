# Personalize example - React Native with Lytics

A React Native (Expo) app for a fictional airline, FlyStride, that personalizes its content with Lytics audiences through Contentstack Personalize. The same code runs on a phone and in the browser.

The app doesn't use the Lytics JS Tag. It sends the signed-in user's email to Personalize, and Personalize looks up the user's Lytics audiences on the server.

| Home | Trip details | My account |
|---|---|---|
| ![Home page with the trip card and a personalized offer](docs/screenshots/phone-home.png) | ![Trip details](docs/screenshots/phone-trip.png) | ![My account with FlyStride Rewards](docs/screenshots/phone-account.png) |

The app has three tabs: **Home** (the upcoming trip and a personalized offer), **My trips** (trip details) and **Account** (FlyStride Rewards membership and sign out). In a browser, it shows at phone width.

## How it works

1. The user signs in with their email.
2. The app fetches the user's experiences with the [Personalize Edge SDK](https://www.npmjs.com/package/@contentstack/personalize-edge-sdk), passing `lyticsIdField: 'email'` and `lyticsIdValue`. Personalize looks up the user's Lytics audiences itself.
3. The app keeps the Personalize user UID (on the device, or in localStorage on web) and sends it on every later request.
4. When the user joins **FlyStride Rewards** from the Account tab, the app sends a Lytics event (`POST /c/{account}/{stream}`, no API key needed). Lytics adds the user to the rewards segment, and Personalize serves the members' offer in the home page's offer card the next time the app loads it.

## Setting up Lytics and Personalize

- In Lytics, create a segment for rewards members, matching the event the app sends when a user joins (`EXPO_PUBLIC_LYTICS_JOIN_EVENT`).
- In Personalize, connect the Lytics account, then create an experience on the home page whose audience is that segment, with a variant for members.

## Getting Started

First, add the environment variables by creating a `.env` file. You can copy the `.env.example` file to get a list of the expected environment variables.

`EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_PROJECT_UID`: The Personalize project UID.
`EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EXPERIENCE_SHORT_UID`: The Short UID of the home page experience.
`EXPO_PUBLIC_LYTICS_ACCOUNT_ID`: The Lytics account ID.
`EXPO_PUBLIC_LYTICS_JOIN_EVENT`: The event sent when a user joins FlyStride Rewards, as a JSON object, for example `{"event":"rewards_join","rewards_member":"true"}`. The app adds the user's email.
`EXPO_PUBLIC_LYTICS_LEAVE_EVENT` (optional): The event sent when a user leaves FlyStride Rewards. Leave it empty to hide the option.

If you're not working with the AWS NA production environment, you can set the following environment variables:

`EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EDGE_API_URL`: The URL of the target Personalize edge environment. For example, `https://eu-personalize-edge.contentstack.com`.
`EXPO_PUBLIC_LYTICS_API_URL`: The Lytics API host, if it isn't `https://api.lytics.io`.

Expo builds every `EXPO_PUBLIC_*` value into the app, so never put a secret in `.env`. The app needs no API keys or tokens.

Then, install the dependencies:

```bash
$ npm install
```

### Run in the browser

```bash
$ npm run web
```

Open [http://localhost:8081](http://localhost:8081) with your browser to see the result.

### Run on a phone

Install **Expo Go** from the App Store or Google Play, then run:

```bash
$ npm start
```

Scan the QR code with the camera (iOS) or with Expo Go (Android). The phone needs to be on the same network as your computer. If it isn't, use `npx expo start --tunnel`.

After you change `.env`, restart with `npx expo start --clear`.

## Starting over

**Sign out** clears the stored user on the device. To see the default content again, sign in with an email Lytics hasn't seen, or leave FlyStride Rewards.

# Personalize the content

Once the above is set up, sign in and join FlyStride Rewards from the Account tab (or the offer card on the home page). The home page shows the members' offer once Lytics has added the user to the segment, which takes a few seconds. Opening the Home tab, or pulling down on it, reloads the offer. Create more experiences in your Personalize project to personalize further.
