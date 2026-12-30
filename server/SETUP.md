# Turning on real friends

Until these steps are done, the Friends tab shows a preview with made-up people. You need a Supabase account (it stores the data and handles sign-in) and a Google account.

**Never share these with anyone, including in a chat:** your database password, Google "client secret", and any Supabase key called `secret` or `service_role`.

## 1. Make the database
1. Create a free account and a new project at https://supabase.com/dashboard. Pick a Canadian region if it is offered, and save the database password somewhere safe.
2. Open **SQL Editor**, paste all of `schema.sql`, and press **Run**. It should finish with no errors. Run it only once.
3. If you ran `schema.sql` before badges and suggestions were added, also run `update-1.sql` once.

## 2. Turn on Google sign-in
1. In Supabase, open **Authentication > Providers > Google** and copy the callback address.
2. In the [Google Auth Platform](https://console.cloud.google.com/auth/overview), create a project. Under **Audience**, choose who can sign in. Under **Data Access**, add `openid`, plus the email and profile ones if they are missing.
3. Under **Clients**, create a **Web application**. Add your site's address under JavaScript origins, and the callback address from step 1 under redirect URIs.
4. Copy the client ID and client secret straight into the Google page in Supabase, and save.
5. In Supabase, open **Authentication > URL Configuration**. Set the Site URL to your site's full address and add the same address to the redirect list.
6. Turn off every other sign-in provider, including Email, so nobody can make fake accounts with it.

## 3. Connect the app
Copy the project address and the **publishable** key from Supabase into `config.js`. These two are safe to be public. The rules in `schema.sql` protect the data.

## 4. Before inviting people
- Try it with two Google accounts: add each other, post, like, comment, then remove the friend and check the posts disappear.
- Decide who checks reports. They are in Supabase under **Table Editor**, schema `private`, table `reports`.
- Read suggestions in the same place, table `suggestions`. The app accepts 300 a day from everyone together.
- To remove a post, delete its row in the `posts` table and its file in **Storage > photos**. To remove a person, first delete their folder in Storage, then the person under **Authentication > Users**.

## Limits we chose
Photos are JPG and 600 KB at most. Each person can add 20 posts and 200 comments a day. People must say they are 17 or older. Blocking someone is permanent.

## Tests
`tests/rules.test.js` tries to break the rules on a local Postgres loaded with `tests/stub.sql` and then `schema.sql`. `tests/e2e.js` runs the app in Chrome as three people against `tests/shim.js`, a stand-in for Supabase (needs PostgREST on port 3001). Google sign-in itself can only be tested on the real project.
