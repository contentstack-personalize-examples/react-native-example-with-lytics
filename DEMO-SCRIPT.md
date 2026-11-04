# Demo script (3–5 minutes)

A talk track for showing server-side Lytics audiences in a mobile app.

## Before you start

- [ ] `.env` is filled in, and the app is running on web (`npm run web`) or on a phone (Expo Go).
- [ ] You use a clean browser profile or a private window. No Lytics JS Tag cookies.
- [ ] You have done one practice run today, so you know the join event still puts users into the segment.
- [ ] You pressed **Reset user**, so the sign-in screen shows a new identity.
- [ ] On a phone, keep the browser version open on a laptop too: the presenter panel is easier to read there.

## 1. The problem (30 s)

> "Many teams want to personalize a mobile app with their Lytics audiences. Until now, Personalize read those audiences from the Lytics JS Tag in the browser. A native app has no JS Tag and no Lytics cookie, so that path doesn't work."

> "Now Personalize resolves Lytics audiences on the server. The app sends only the user's ID."

## 2. Sign in as a new user (45 s)

Point at the presenter panel as you go.

> "This is Nimbus Air, a demo airline app. It is one React Native codebase that runs on a phone and in the browser."

Press **Sign in**.

> "The app sends the user's email to the Personalize edge with the manifest request. There is no Lytics script on this page."

> "The edge returns a Personalize user UID. The app stores it and sends it on every request."

> "Lytics has never seen this user, so they're in no segment. Experience E shows the default content: 'Fly further with Nimbus Air'."

## 3. Join the audience (90 s)

> "Now something happens in Lytics. In real life, this is the customer joining the loyalty program on another channel. Here I send that event to Lytics."

Press **Join audience**. The timer starts.

> "Lytics updates the user's segments. The app keeps asking Personalize for the user's experience."

When the content changes:

> "There: 'Your lounge pass is ready'. The panel shows the user is in the segment, Experience E now serves the targeted variant, and it took **N seconds** from the Lytics event."

> "The app did nothing special. It sent the same request with the same user ID. Personalize looked the audience up in Lytics on the server."

## 4. Leave the audience (optional, 45 s)

Only if **Leave audience** is shown.

> "It works the other way too. When the user leaves the segment, the default content comes back."

Press **Leave audience** and wait for the default content.

## 5. Wrap up (30 s)

> "To sum up: no Lytics SDK in the app, one ID on each request, and Lytics audiences drive the content within seconds. This works for any channel that can make an HTTP request: mobile apps, kiosks, server-rendered pages."

Press **Reset user** so the next demo starts clean.

## If something goes wrong

- **The timer runs out.** Say "Lytics is busy, let me show you a run from earlier". Then use the screenshots or recording. Afterwards, check that the join event still matches the segment's rule.
- **"The demo is not configured".** `.env` wasn't loaded. Restart Expo with `npx expo start --clear`.
- **The phone can't load the app.** Run `npx expo start --tunnel`, or switch to the browser version.
