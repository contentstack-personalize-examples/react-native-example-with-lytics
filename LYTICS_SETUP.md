# Lytics setup

This guide sets up the Lytics side of the example and connects it to the experience that the stack import creates. Do it after you [import the stack](README.md#import-the-stack).

When you're done:

- Lytics has a **FlyStride Rewards Members** audience. Users join it when the app sends `flystride_rewards_member=true` and leave it when the app sends `false`.
- The **Home screen offer** experience in Personalize shows its **Rewards members** variant to that audience.

## Why there's a placeholder audience

A stack import can't create Lytics audiences, because Personalize syncs them from your Lytics account. If an experience variant targets only a Lytics audience, the import drops the variant and its entry content.

So the exported experience targets **FlyStride Rewards Members (placeholder)**, an audience built on a custom attribute that the app never sets. The variant and its content survive the import, and step 4 below swaps the placeholder for the Lytics audience.

## Before you start

- A Contentstack organization with Personalize, and a Lytics project in it (open **Lytics** in Contentstack). The Lytics project holds the Lytics account that the app sends events to (`EXPO_PUBLIC_LYTICS_ACCOUNT_ID`).
- Server-side Lytics audiences enabled for your organization. Contact your Contentstack representative if you aren't sure.

## 1. Map the field in Lytics

The app sends Lytics events like these to the `default` stream, with the user's email added:

| User action | Event |
|---|---|
| Joins FlyStride Rewards | `{"event":"rewards_join","flystride_rewards_member":"true"}` |
| Leaves FlyStride Rewards | `{"event":"rewards_leave","flystride_rewards_member":"false"}` |

You can change both events in `.env` (`EXPO_PUBLIC_LYTICS_JOIN_EVENT`, `EXPO_PUBLIC_LYTICS_LEAVE_EVENT`). If you do, use your field and values in the steps below.

For an audience to use `flystride_rewards_member`, Lytics must store it on the user profile:

1. In Lytics, open the schema of the **user** table and create a field:
   - **ID:** `flystride_rewards_member`
   - **Type:** string
   - **Merge operation:** latest, so leaving the program replaces `true` with `false`.
2. Add a mapping from the `default` stream to that field, with the expression `flystride_rewards_member`. A field without a mapping never receives data.
3. Publish the change. Schema edits are staged until you publish them. Some accounts group them into a schema patch, which you apply instead. Either way, the field gets no data until the change is live.
4. Check that `email` is an identity field. It is in a new Lytics account. Personalize looks up users by the field in `EXPO_PUBLIC_LYTICS_ID_FIELD` (`email` by default), so it must identify the user.

See the Lytics documentation on schema fields and mappings for the exact screens in your account.

## 2. Create the audience in Lytics

1. In Lytics, create an audience:
   - **Name:** FlyStride Rewards Members
   - **Slug:** `flystride_rewards_members`
   - **Rule:** `flystride_rewards_member` is `true`.

   As FilterQL:

   ```
   FILTER AND (flystride_rewards_member = "true") FROM user ALIAS flystride_rewards_members
   ```

2. Turn on **API access** for the audience. Personalize only lists Lytics audiences that are available through the API.

## 3. Connect Lytics to the Personalize project

The import created a Personalize project named **FlyStride Mobile**. Connect it from the Lytics side:

1. In Contentstack, open **Lytics**, then the Lytics project from [Before you start](#before-you-start).
2. Open **Manage Connections**.
3. Under **Personalize Projects**, select **FlyStride Mobile**, and save.

A Personalize project can be connected to only one Lytics project. See [CDP integration](https://www.contentstack.com/docs/personalize/about-cdp-integration) for more about connections.

Once it's connected, **FlyStride Rewards Members** shows up in the Personalize project's audiences, with Lytics as its source.

## 4. Swap the placeholder audience for the Lytics audience

1. In Personalize, open the **Home screen offer** experience.
2. Edit the **Rewards members** variant:
   - add the **FlyStride Rewards Members** Lytics audience
   - remove **FlyStride Rewards Members (placeholder)**.
3. Save, and activate the new version of the experience. The previous version is archived.
4. Optional: delete the placeholder audience and the **FlyStride Rewards member (placeholder)** attribute. Nothing else uses them.

The variant's entry content (the members' offer in the **Home Screen** entry) stays linked, so there's nothing to change in the CMS. Check that the entry variant is published to the environment the app reads from.

## 5. Check it

1. Run the app (see the [README](README.md#run-the-app)) and sign in with an email Lytics hasn't seen. The home screen shows the default offer, **Earn miles on every trip**.
2. Join FlyStride Rewards from the Account tab.
3. Optional: check Lytics directly. For an account on `api.lytics.io`, this lists the user's API-enabled audiences:

   ```bash
   curl -s "https://api.lytics.io/api/me/<LYTICS_ACCOUNT_ID>/email/<EMAIL>" | jq '.data.segments'
   ```

   `flystride_rewards_members` should be in the list within a few seconds.

4. Go back to the Home tab, and pull down to refresh after a couple of seconds. The offer changes to **Your lounge pass is ready**.

If the offer doesn't change:

| Check | What to look for |
|---|---|
| Lytics membership (step 3 above) | If the audience isn't listed, check the field mapping and the audience rule, and that API access is on. |
| The audience in Personalize | It's listed in the project's audiences, with Lytics as its source. |
| The experience | It's active, and the **Rewards members** variant targets the Lytics audience. |
| The manifest request | In the browser's Network tab, the `manifest` response lists the experience with variant `0` once the user is a member. |
| The content request | The `entries` request to the Delivery API carries an `x-cs-variant-uid` header such as `cs_personalize_0_0`. If the manifest has the variant but the content is the default, publish the entry variant. |
