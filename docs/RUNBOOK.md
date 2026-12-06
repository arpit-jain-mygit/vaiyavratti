# Vaiyavratti runbook

How to build, check, deploy, roll back and operate the app. Keep this file current when the process changes.

## 1. What the app is

- A single self-contained `index.html` built from the Design Canvas screens in `canvas-source/project/`.
- No server. It is static files on S3, served through CloudFront.
- The source of truth is `canvas-source/project/`. `index.html` is a build output and is committed so that the deployed file can be checked against git.

## 2. Environments

| Environment | Where it is served | Storage | How it gets updated |
|---|---|---|---|
| dev | https://d1tjpx2l9q6buv.cloudfront.net | S3 `vaiyavratti-dev-<account>-ap-south-1` behind CloudFront `E2WHKGZ77I7UQU` | Automatic on every merge to `main` (workflow `deploy-dev`, PR #4) |
| live | https://d3ienkcrbtyusa.cloudfront.net | S3 `vaiyavratti-app-<account>-ap-south-1` behind CloudFront `E2JJJILDLZW3TB` | Not wired yet. Manual, planned as part of `demo`/`prod` |
| demo / prod | GitHub environments exist, with required reviewers | Not created yet | Not built yet |

Both buckets are private. Access is through CloudFront Origin Access Control (OAC).

## 3. Set up a local copy

```bash
git clone https://github.com/arpit-jain-mygit/vaiyavratti.git
cd vaiyavratti
```

Python 3 is needed for the build and the screen check. Node 18+ is needed for the smoke tests.

## 4. Change a screen

1. Edit the files in `canvas-source/project/` (`*.dc.html`, `canvas.json`, `photos/`, `vendor/`, `support.js`).
2. Rebuild `index.html`:

   ```bash
   python3 tools/build_single.py canvas-source/project index.html
   ```

3. Check the screens:

   ```bash
   python3 tools/check_screens.py
   ```

4. Run the smoke tests against a local build:

   ```bash
   cd tests/smoke
   npm install
   npx playwright install chromium
   npm test
   ```

5. Commit `canvas-source/` and `index.html` together, on a branch, and open a PR.

Note: the README's build example still says `app`. The correct folder is `canvas-source/project`.

## 5. Review and merge

- `main` is protected. A PR needs **1 approval**, required check **Screen checks** (CI), and resolved conversations.
- Stale approvals are dismissed when new commits are pushed.
- Force pushes and branch deletion are blocked.
- The author cannot approve their own PR. Apoorv (`apoorv2009`) reviews Arpit's PRs and Arpit reviews his.

## 6. Deploy to dev

Dev deploys happen automatically when a PR merges to `main`:

1. The `Screen checks` job runs on the PR.
2. After merge, `deploy-dev` builds nothing new. It uploads the committed `index.html` to the dev bucket with `cache-control: max-age=300`.
3. It invalidates `/*` on the dev CloudFront distribution.
4. It fetches the dev URL and checks that the page contains `वैयावृत्य`.

To check it by hand:

```bash
curl -s https://d1tjpx2l9q6buv.cloudfront.net/ | grep -c "वैयावृत्य"
```

If the Actions run fails, open the run in the GitHub Actions tab and read the failing step first.

## 7. Smoke tests

- Tests live in `tests/smoke/smoke.spec.js` (5 tests).
- Against a local file: `npm test` in `tests/smoke`. It starts a local static server.
- Against a deployed site: `SMOKE_URL=https://d1tjpx2l9q6buv.cloudfront.net npm test`.
- If a test fails, open `tests/smoke/test-results/` and the trace file it points to.
- Not yet a required check on PRs. Adding it is a later step.

## 8. Promote to demo or prod

Not automated yet. The plan:

1. Add a `demo` workflow that is triggered manually and waits for a reviewer in the `demo` GitHub environment.
2. Upload to the demo bucket or path.
3. Run the smoke tests with `SMOKE_URL` set to the demo URL.
4. Repeat for `prod`, with its own reviewers.

The environments `demo` and `prod` already have required reviewers (Arpit and Apoorv) and branch restrictions. The workflows and buckets are not created yet.

## 9. Roll back

`main` cannot be pushed to directly. Rollback goes through a PR like any other change:

```bash
git checkout main
git pull
git checkout -b rollback/<short-name>
git revert <bad-commit-sha>
git push -u origin rollback/<short-name>
```

Open the PR, get the approval, and merge. Dev redeploys the reverted `index.html` automatically after the merge.

Urgent case: the reviewer is unavailable and dev is broken. Ask the other owner for approval first. Do not bypass branch protection without an explicit decision by the repo owner.

There are no release tags yet. Adding a tag on each release is recommended, so rollback can point at a name instead of a SHA.

## 10. AWS access

Humans sign in with IAM Identity Center (region `ap-south-1`). No long-lived access keys are used by people.

- Access portal (CLI start URL): `https://d-9f675ad2b7.awsapps.com/start`
- Account `552808407801`. Permission sets: `AdministratorAccess` for the owner (Arpit), `ReadOnlyAccess` for reviewers (Apoorv).
- CLI setup on each Mac: `aws configure sso` with the start URL above, region `ap-south-1`, profile name `vaiyavratti`. Then `aws sso login --profile vaiyavratti`.
- Check identity: `aws sts get-caller-identity --profile vaiyavratti`.
- GitHub Actions does not use access keys. It assumes the role `vaiyavratti-deploy` through the OIDC provider for `token.actions.githubusercontent.com`.
- The role trust matches the immutable subject that GitHub sends for this repo (`repo:arpit-jain-mygit@<owner-id>/vaiyavratti@<repo-id>:ref:refs/heads/main`, plus the `demo`/`prod` environment subjects). If the deploy fails with `Not authorized to perform sts:AssumeRoleWithWebIdentity`, compare the trust policy against the repo's OIDC subject setting (`gh api repos/arpit-jain-mygit/vaiyavratti/actions/oidc/customization/sub`).
- The GitHub repository variable `AWS_DEPLOY_ROLE_ARN` holds the role ARN.
- **Never paste access keys or passwords into chat, issues, or the repo.** If a key leaks, deactivate it in IAM first, then rotate it.

## 11. Admin items (need the AWS admin or repo owner)

- Confirm `vaiyavratti-cli` and any old `apoorv` IAM access keys are deleted. Both are replaced by Identity Center.
- Keep root for account-level work only (billing settings, account email). Use the Identity Center admin user for everything else.
- Decide repo visibility. It is currently public.
- Decide whether `prod` goes to a separate AWS account.
- Make the smoke tests a required check, after they have been stable for a few runs.

## 12. Known gaps

- Real phone checks (iOS and Android) for the header, list and bottom bar are not done yet. Only desktop-sized Chromium runs in the smoke tests.
- Phase 1 features (login, roles, bulk upload, real data, aushadhi flow) are not started.
- The README build path is stale (see section 4).

## 13. Preview folders and branch cleanup

- Every feature branch push builds a preview at `https://d1czak5guu5d54.cloudfront.net/<branch-slug>/index.html` (workflow `preview`). The URL must end in `index.html`. A folder URL ending in `/` returns 403.
- When a PR is **merged**, workflow `preview-teardown` deletes that branch's preview folder and the merged branch on GitHub. Closed-without-merge PRs are not touched.
- `cleanup-previews` runs daily as a backstop. It deletes any preview folder whose branch no longer exists.
- Both teardown paths use the role `vaiyavratti-preview-cleanup`. Its trust allows `main` and the `pull_request` event of `arpit-jain-mygit/vaiyavratti`. Keep the trust list to these two.
