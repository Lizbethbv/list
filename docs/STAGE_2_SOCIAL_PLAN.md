# LIZT Stage 2: social discovery plan

Status: **proposal only.** Nothing here is built, and no database changes have been made. Every migration below needs review and approval before it runs.

## Goal

Add friends-focused social features to LIZT without disrupting the editorial discovery app that already works. Visitors without an account keep the current experience; accounts add social layers on top.

Guiding rules:

- **Private by default.** New accounts start private; nothing is public unless the person chooses it.
- **Friends, not followers.** Connections are mutual, closer to Snapchat than to a public feed.
- **Safety before launch.** Blocking, reporting and moderation ship before any public sign-up.
- **Additive.** New tables only. The `listings` table and its approved-only policy stay as they are.

## Build order

Each step is its own branch, reviewed and tested before the next begins.

| Step | What | Depends on |
|---|---|---|
| 2.1 | Accounts and sign-in | Nothing |
| 2.2 | Profiles (public or private) | 2.1 |
| 2.3 | Move browser saves and plans into the account | 2.1 |
| 2.4 | Friend requests and blocking | 2.2 |
| 2.5 | "Interested" and "Going" on events, with who's going among friends | 2.4 |
| 2.6 | Photo posts of places visited | 2.4 |
| 2.7 | Friends activity feed | 2.5, 2.6 |
| 2.8 | Reporting and moderation tools | 2.6 |
| 2.9 | Video and 24-hour Moments | 2.8 |
| Launch | Privacy policy, terms, age rules, account deletion | All of the above |

## 1. Accounts and authentication

- **Supabase Auth** with email magic links first; Sign in with Apple and Google later.
- Next.js needs Supabase's server helper package (`@supabase/ssr`) so sign-in works with cookies. That's a new dependency and needs approval.
- This project uses Next.js Cache Components, so pages that read the signed-in user must stream that part behind `Suspense`. The Next.js guide in `node_modules/next/dist/docs/01-app/02-guides/authentication-with-cache-components.md` covers the pattern; read it before building.
- Signed-out visitors can still browse everything public.

## 2. Profiles

- Username (unique), display name, photo, short bio, home city, and a **private account** switch, on by default.
- A private profile shows only name and photo to non-friends.
- The current browser-only profile (name and interests) becomes the starting point when someone signs up.

## 3. Friend connections

- Request, accept, decline, cancel and remove.
- **Blocking** hides both people from each other everywhere and removes any friendship.
- One row per pair of people, so there are never duplicate friendships.

## 4. Friends activity feed

- Shows friends' posts and "going" activity, newest first.
- Only items the viewer is allowed to see, enforced by the database, not just the page.
- Starts as a simple list on a new **Friends** tab; ranking can come later.

## 5. Photo and video sharing

- Photos first: a post is attached to a listing or a place, with a caption.
- Files go to a **private** Supabase Storage bucket and are shown through short-lived signed links, so a post's visibility rules also protect its image.
- Strip location data (EXIF) from photos before upload, and limit size and type.
- Video and 24-hour Moments come after moderation exists. Moments are deleted automatically when they expire.

## 6. Event attendance

- People can mark an event **Interested** or **Going**, and choose who sees it: friends, or just me.
- Event pages show "3 friends are going" only to signed-in friends, never to the public.
- This replaces nothing; browser saves keep working for signed-out visitors.

## 7. Privacy and safety

| Control | Purpose |
|---|---|
| Private by default | New accounts aren't discoverable |
| Per-item visibility | Posts and attendance: friends or only me |
| Block | Full mutual hiding |
| Report | Posts, comments, profiles |
| Moderation queue | Reports reviewed in the Supabase dashboard at first |
| Account deletion | Removes profile, posts and files |
| Data export | Lets people download their data |
| Age rules | Minimum age decided with legal advice before launch |

Before public launch: a privacy policy and terms, ideally reviewed by a lawyer, since this stores photos and where people go.

## 8. Supabase structure and permissions

### Proposed tables (sketch, not final SQL)

| Table | Key columns | Who can read | Who can write |
|---|---|---|---|
| `profiles` | `id` (= auth user), `username`, `display_name`, `avatar_path`, `bio`, `city_id`, `is_private` | Public fields for everyone; full profile for self and friends | Only the owner |
| `friendships` | `user_low`, `user_high`, `requested_by`, `status` (pending, accepted) | The two people involved | Requester creates; recipient accepts |
| `blocks` | `blocker_id`, `blocked_id` | The blocker | The blocker |
| `attendance` | `user_id`, `listing_id`, `status` (interested, going), `visibility` | Self, plus friends if visibility allows | Only the owner |
| `posts` | `id`, `author_id`, `listing_id`, `caption`, `media_path`, `visibility`, `created_at`, `expires_at` | Author, plus friends if allowed and not blocked | Only the author |
| `reports` | `reporter_id`, `target_type`, `target_id`, `reason`, `status` | Only the reporter (moderators use the dashboard) | Any signed-in person |
| `saved_items`, `plan_items`, `collections` | Moved from browser storage in step 2.3 | Only the owner | Only the owner |

### Permission rules

- **Row Level Security on every new table**, with policies written per action (read, insert, update, delete).
- Grant only what each policy needs. In particular, never grant `anon` any write access, and never grant `TRUNCATE`.
- A shared database function, `are_friends(a, b)`, that checks friendship and blocks, so every policy uses the same logic.
- Signed-out visitors (`anon`) get no access to any social table.
- Storage policies mirror the post rules, so a file is visible exactly when its post is.
- Each migration is a reviewed SQL file kept in the project under `supabase/migrations/`, with a matching undo file. Nothing is changed by hand in production.

### Testing permissions

For each table, test as: signed out, the owner, a friend, a stranger, and a blocked person. These permission tests run before any feature ships.

## Before Stage 2 starts

1. Finish stabilization: commit the location selector and confirm Vercel deploys. (The Supabase security review is complete: `listings` is read-only for `anon` and `authenticated`, and RLS shows only approved listings.)
2. Decide the minimum age and get a privacy policy started.
3. Approve step 2.1 and its new dependency.
