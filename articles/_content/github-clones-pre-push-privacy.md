# Why Your Brand-New GitHub Repo Gets Cloned Immediately (And What to Never Push)

If you've ever published a brand-new public repository on GitHub and checked your traffic stats a few days later, you might have done a double take. On our own Flippin Fin Adventures GitHub account, four new public repositories racked up **240 clones in two weeks**—even though three of them had **zero to five web page views**. A simple profile README with zero web views had 51 clones. A static website repo with one web view had 94.

Those aren't dozens of curious developers stumbling onto a new repo. They're automated bots.

## What's Actually Cloning Your Code

Every time you create a public repository or push a new commit, GitHub broadcasts it on its public events feed. Within minutes, automated crawlers react to that stream and run `git clone` without ever opening your repo in a browser. Some are harmless—code search indexers, academic datasets, and public archive bots. Others are **secret-scanners** actively hunting for accidentally committed API keys, cloud credentials, database passwords, and personal access tokens.

Because GitHub doesn't reveal who clones a public repository, you only see the spike in aggregate numbers right after each push.

## Why "I'll Just Delete It" Doesn't Work

A common mistake is pushing a sensitive file by accident, realizing it two minutes later, and pushing a second commit to remove it. That doesn't undo the leak for two reasons:

1. **Git remembers everything.** Removing a file in a new commit still leaves the original secret sitting in your commit history.
2. **Scanners are faster than you.** Automated bots often clone a repo within seconds or minutes of a push—meaning a leaked key can be harvested before you even notice the mistake.

If a real API key or token ever hits a public repo, the only safe fix is to **revoke and rotate it immediately**, not just delete the file.

## A Quick Pre-Push Checklist

Building in public is one of the best ways to share projects, games, and tools—you just have to treat every `git push` as permanent the instant it happens. Before pushing to any public repository, double-check that you've left out:

- **Secrets and `.env` files:** Never commit API keys, OAuth tokens, passwords, or `.env` files. Add `.env` and secret folders to `.gitignore`, and commit a blank `.env.example` template instead.
- **Personal names and email addresses:** Check your Git commit identity (`git config user.name` and `user.email`). Use your brand or handle and GitHub's `users.noreply.github.com` address so your personal email isn't baked into every commit.
- **Local file paths and machine details:** Hardcoded paths like `/Users/yourname/...` or `C:\Users\yourname\...` quietly leak usernames and local setup details. Use relative paths or environment variables.
- **Hidden image metadata (EXIF/GPS):** Photos and screenshots can carry GPS coordinates, camera info, and timestamps inside the file. Strip metadata from images before adding them to a public repo.
- **Live upload or production configs:** Keep live deployment tokens, private channel IDs, and personal automation scripts in a private environment, not in public template repos.

Public code is read by machines long before it's read by people. A 30-second check before you push keeps your keys safe, your privacy intact, and your projects clean from day one.
