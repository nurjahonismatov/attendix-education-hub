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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Attendix architecture
- Keep TanStack Start target versions and generated Cloud integration files; imported source must adapt to this runtime.
- Store all school records in Cloud with institution and role-scoped RLS; security-definer mutations validate every related institution.
- Use authenticated server functions for SMS and AI; load privileged clients inside authorized handlers to prevent client exposure.
- Queue absence notifications transactionally, claim before delivery, and never replay ambiguous provider outcomes to prevent duplicates.
- Keep role workspaces in the managed authenticated route; shared record editors and history modules perform real mutations under RLS.

- Calculate school calendar dates in Asia/Tashkent before deriving reporting periods, to avoid UTC-midnight boundary errors.
- Restrict membership and student identity/verification writes with column grants; verified parent linking and revocation must use authorized database functions.
- Treat all server-side provider failures after SMS submission as ambiguous unless rejection is explicit, to prevent duplicate parent notifications.
- Enforce institution entitlements inside role helpers, so suspended/expired subscriptions cannot be bypassed through direct record requests.
