<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Execution summaries use the AI Gateway SDK in server-only helpers, called through a validated server function from the execution UI; the Factory API and polling remain authoritative.
- The Factory URL comes from `VITE_FACTORY_API_URL`, falling back to the live Factory URL constant in `src/api/client.ts` because published builds may lack the env var; every page renders live responses mapped in `src/api/*`, with no demo or sample fallbacks, because substitute data hides real backend state.
