<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- `entries` and `profiles` are not readable by visitors directly: RLS lets a signed-in user read and write only their own rows. Public pages (feed, profiles, show reviews, username check) read through server functions in `src/lib/*.functions.ts` backed by `public-db.server.ts` (service role), which return only display fields, never user ids.
- TMDB is called only from `src/lib/tmdb.server.ts`; the key stays server-side.
- Show name, poster and year are copied onto each entry so lists never need a TMDB call.
- The app is dark-only: `<html class="dark">`, tokens in the `.dark` block of `src/styles.css`.
- Profile pictures live in the private `avatars` bucket under `<user id>/`; pages receive signed links from the server (public buckets are blocked in this workspace), and the owner's browser signs its own.
- Home-screen support is manifest-only (`public/manifest.webmanifest` plus head tags), with no service worker; offline use was not asked for and workers leave stale pages behind.
