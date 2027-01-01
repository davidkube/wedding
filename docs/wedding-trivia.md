# Wedding trivia

## Vercel setup

Connect a persistent Neon Postgres database to the wedding project, with an isolated preview branch. Set the following server variables for Preview and Production in Vercel, using isolated database branches in each environment.

- `TRIVIA_DATABASE_URL` is a pooled Neon connection string. A Neon integration providing `DATABASE_URL` also works. The database role must be able to create the trivia tables on first use.
- `TRIVIA_HOST_PASSWORD` is the private MC password. Use a strong password of at least 16 characters or a five-digit PIN. A short PIN is easy to guess. Five incorrect attempts pause new sign-ins for the rest of a one-minute window across the event. Active sessions and guests can continue. Each environment has its own random signing key in Neon. Never use a public environment variable for either value.
- `TRIVIA_EVENT` is optional. Keep it stable across deployments of the same event. Preview and production use distinct round identifiers.

Redeploy after configuration. Open /trivia in a signed-out browser. The game must offer entry after a guest types a name. A 503 means the database or configuration is unavailable. Verify the public domain and scan a printed proof before the full print run. Keep the projector and MC on the same deployment as guests. Avoid deploying during play.

## MC instructions

1. Open /trivia/host privately and sign in. The MC session lasts 12 hours. Open /trivia/screen on the projector in a separate browser or device. Only show the projector window to guests.
2. Check entries arrive and remove inappropriate names. Guests use individual nicknames and can play from a shared phone. The same submitted entry can be retried without scoring twice.
3. Close entries once everyone finishes. This prevents late entries before any answer can be revealed. Use the question selector, Reveal and Next. The projector polls every 1.5 seconds while visible. Show leaderboard displays the first ten places. Ties share a rank.
4. Export CSV before starting a new round. Reset requires a closed round and typing RESET. This creates a new round and keeps old scores out of the new standings. Old scores remain in Neon until removed under your retention policy. Sign out when finished.

Rehearse in Preview using its own database. Only use synthetic nicknames during testing. An MC who reveals real answers in an open-to-guests preview could spoil the game.

## Cloud checks

The pull request workflow builds the site and runs the scoring and HTML checks, then starts two production-mode Next processes on a GitHub-hosted runner. It requests an isolated temporary Neon project for synthetic players, compares 120 concurrent HTTP submissions with a separate database read, tests cross-server updates and requests disposal. The load test never uses a wedding connection string. Browser checks use separate cookies for the guest, MC and projector. This is an application and database test, not a measurement of venue Wi-Fi or Vercel edge capacity.
