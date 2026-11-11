# Personalize example - React Native with Lytics

A React Native (Expo) app for a fictional airline, FlyStride, that personalizes its content with Lytics audiences through Contentstack Personalize. The same code runs on a phone and in the browser.

The app doesn't use the Lytics JS Tag. It sends the signed-in user's email to Personalize, and Personalize looks up the user's Lytics audiences on the server. All of the app's content comes from Contentstack, and Personalize picks the entry variants to show.

| Home | Trip details | My account |
|---|---|---|
| ![Home page with the trip card and a personalized offer](docs/screenshots/phone-home.png) | ![Trip details](docs/screenshots/phone-trip.png) | ![My account with FlyStride Rewards](docs/screenshots/phone-account.png) |

The app has three tabs: **Home** (the upcoming trip and a personalized offer), **My trips** (trip details) and **Account** (FlyStride Rewards membership and sign out). In a browser, it shows at phone width.

## How it works

1. The user signs in with their email.
2. The app fetches the user's experiences with the [Personalize Edge SDK](https://www.npmjs.com/package/@contentstack/personalize-edge-sdk), passing `lyticsIdField: 'email'` and `lyticsIdValue`. Personalize looks up the user's Lytics audiences itself.
3. The app keeps the Personalize user UID (on the device, or in localStorage on web) and sends it on every later request.
4. The app fetches its content from the Contentstack Delivery API, passing the variant aliases from the manifest in the `x-cs-variant-uid` header. Contentstack returns the entry variants for the user's experiences, or the base entries.
5. When the user joins **FlyStride Rewards** from the Account tab, the app sends a Lytics event (`POST /c/{account}/{stream}`, no API key needed). Lytics adds the user to the **FlyStride Rewards Members** audience, and the next time the app loads the home screen, Personalize serves the members' offer.

## Set up Contentstack

This example comes with an export of the CMS stack and the Personalize project in the `stack/` directory. Importing it creates:

- the content types and entries for all of the app's content:

  | Content type | Content |
  |---|---|
  | **Navigation** | Brand name, tab labels and screen titles |
  | **Sign In Screen** | The sign-in screen |
  | **Home Screen** | The home tab: the upcoming trip (a reference to a **Trip** entry), quick actions, the offer card and the tiles |
  | **Trip** | The sample booking: flight, times, gates and travelers |
  | **Trip Screen** | Labels and links on the trip details screen |
  | **Account Screen** | FlyStride Rewards copy, the sample miles balance, and the join, leave and sign-out labels |

- the **FlyStride Mobile** Personalize project, connected to the stack
- the **Home screen offer** experience, whose **Rewards members** variant has an entry variant of **Home Screen** with the members' offer.

### Install the CLI and log in

```bash
$ npm install -g @contentstack/cli
$ csdx config:set:region <REGION>
$ csdx auth:login
```

Use your region code, for example `NA` or `EU` (run `csdx config:get:region` to see the current one). For a region that isn't listed, set a custom region with its URLs, including the Personalize URL (see `csdx config:set:region --help`).

### Import the stack

1. In Contentstack, create a stack (for example "FlyStride Mobile"), and copy its API key.
2. Import the content and the Personalize project:

   ```bash
   $ csdx cm:stacks:import -k <YOUR_STACK_API_KEY> -d "./stack"
   ```

3. Go to **Settings > Tokens** and create a delivery token for the `production` environment.
4. In Personalize, open the **FlyStride Mobile** project. Under **Settings > General**, copy the **Project UID**.

### Set up Lytics

A stack import can't create Lytics audiences, so the experience targets a placeholder audience at first. Follow [LYTICS_SETUP.md](LYTICS_SETUP.md) to:

1. map the `flystride_rewards_member` field in Lytics
2. create the **FlyStride Rewards Members** audience
3. connect the Lytics project to the Personalize project
4. swap the placeholder audience for the Lytics one.

## Getting Started

First, add the environment variables by creating a `.env` file. You can copy the `.env.example` file to get a list of the expected environment variables.

`EXPO_PUBLIC_CONTENTSTACK_API_KEY`: The API key of the stack you imported.
`EXPO_PUBLIC_CONTENTSTACK_DELIVERY_TOKEN`: The delivery token you created.
`EXPO_PUBLIC_CONTENTSTACK_ENVIRONMENT`: The environment the delivery token is for (`production`).
`EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_PROJECT_UID`: The Personalize project UID.
`EXPO_PUBLIC_LYTICS_ACCOUNT_ID`: The Lytics account ID.
`EXPO_PUBLIC_LYTICS_JOIN_EVENT`: The event sent when a user joins FlyStride Rewards, as a JSON object. The default, `{"event":"rewards_join","flystride_rewards_member":"true"}`, matches [LYTICS_SETUP.md](LYTICS_SETUP.md). The app adds the user's email.
`EXPO_PUBLIC_LYTICS_LEAVE_EVENT` (optional): The event sent when a user leaves FlyStride Rewards. Leave it empty to hide the option.

If you're not working with the AWS NA production environment, you can set the following environment variables:

`EXPO_PUBLIC_CONTENTSTACK_DELIVERY_API_HOST`: Just the host of the target CMS delivery environment. For example, `eu-cdn.contentstack.com`.
`EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EDGE_API_URL`: The URL of the target Personalize edge environment. For example, `https://eu-personalize-edge.contentstack.com`.
`EXPO_PUBLIC_LYTICS_API_URL`: The Lytics API host, if it isn't `https://api.lytics.io`.

Expo builds every `EXPO_PUBLIC_*` value into the app. The delivery token is read-only and meant for client apps, but never put a management token or any other secret in `.env`.

## Run the app

Install the dependencies (you need a current Node.js LTS release):

```bash
$ npm install
```

You can run the app in a browser, on a phone, or both at once. Both use the same code and the same `.env`.

### Run in the browser

1. Start the app:

   ```bash
   $ npm run web
   ```

2. Open [http://localhost:8081](http://localhost:8081) in your browser.
3. Optional: to see it as a phone, open your browser's developer tools and turn on device emulation (in Chrome, press `Cmd+Shift+M` on macOS or `Ctrl+Shift+M` on Windows and Linux) and pick a phone.
4. To see what the app sends, open the **Network** tab and filter on `manifest|entries|lytics`:
   - the `manifest` request carries only the user's identity, in the `X-Lytics-Id-Field` and `X-Lytics-Id-Value` headers, and its response holds the active variant of each experience.
   - the `entries` requests fetch the app's content, with the variant aliases in the `x-cs-variant-uid` header.
   - the `lytics.io/c/...` request is the event sent when the user joins or leaves FlyStride Rewards.

To reach the browser version from a phone on the same network, open `http://<your computer's IP address>:8081`.

### Run on a phone

The app runs on a phone through **Expo Go**, with no native build.

1. Install **Expo Go** from the App Store or Google Play. Use the latest version: Expo Go only opens apps built for an Expo SDK version it supports.
2. Connect the phone to the same Wi-Fi network as your computer.
3. Start the app:

   ```bash
   $ npm start
   ```

4. Open the app on the phone:
   - **iOS:** scan the QR code in the terminal with the Camera app, and open the link in Expo Go.
   - **Android:** open Expo Go, tap **Scan QR code**, and scan the QR code in the terminal.
   - Or, in Expo Go, tap **Enter URL manually** and enter the `exp://` address shown in the terminal (for example `exp://192.168.1.2:8081`).

   The first load takes a few seconds while the app is bundled.
5. To reload the app, shake the phone and tap **Reload**.

If the phone can't reach your computer (for example on an office or guest network), start the app with a tunnel instead. It works across networks:

```bash
$ npx expo start --tunnel
```

### Troubleshooting

| Problem | What to do |
|---|---|
| The phone can't connect, or keeps loading | Use `npx expo start --tunnel`, and check that your firewall allows Node.js. |
| Expo Go says the SDK version is incompatible | Update Expo Go. |
| You changed `.env` but nothing changed | Expo builds the values into the app when it starts. Stop it, then run `npx expo start --clear`. |
| Joining shows an error that Lytics dropped the event | Lytics rejected the request, for example because of a blocked user agent. Check the error message, and try a normal browser or a phone. |
| The app says it couldn't load its content | Check the stack API key, delivery token and environment in `.env`, and that every entry is published to that environment. |
| The offer doesn't change after you join | Pull down on the Home tab again after a couple of seconds (see [Personalize the content](#personalize-the-content)). If it still doesn't change, follow the checks at the end of [LYTICS_SETUP.md](LYTICS_SETUP.md#5-check-it). |

## Starting over

**Sign out** clears the stored user on the device. To see the default content again, sign in with an email Lytics hasn't seen, or leave FlyStride Rewards.

# Personalize the content

Once the above is set up, sign in and join FlyStride Rewards from the Account tab (or the offer card on the home page). Opening the Home tab, or pulling down on it, reloads the offer.

Personalize answers each request with the Lytics audiences it already has for the user, then refreshes them from Lytics in the background. So the first request after the user joins still returns the old offer, and the next one returns the members' offer. In the app, go back to the Home tab, then pull down on it again after a couple of seconds.

Everything the app shows comes from the entries above, so you can change any of it in Contentstack and publish it, with no code change. To change what members see, edit the **Rewards members** variant of the **Home Screen** entry.

The app sends the variant aliases with every content request after sign-in, so you can also personalize the **Home Screen**, **Trip Screen** and **Account Screen** entries: create experiences on those content types, with their own Lytics audiences and entry variants, and the app shows them.
