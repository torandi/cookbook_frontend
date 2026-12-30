<!-- BEGIN:nextjs-agent-rules -->
 
# Next.js: ALWAYS read docs before coding
 
Before any Next.js work, find and read the relevant doc in `node_modules/next/dist/docs/`. Your training data is outdated — the docs are the source of truth.

## Testing authentication

When testing the app against a non-production backend, sign in with username `debug`
and password `debug`. This test identity is implemented in backend code and is not
stored in the database.
 
<!-- END:nextjs-agent-rules -->