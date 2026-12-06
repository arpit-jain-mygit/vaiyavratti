# Vaiyavratti roadmap TODO

From the roadmap meeting. The transcript was garbled, so items marked **(decide)** need confirming. Each phase starts only when the previous gate is met. No dates were set.

## Phase 0: Foundations (build and release)
- [ ] Write infrastructure as code (Terraform or a script) for every AWS resource (partly done: the dev site is in `infra/dev-web`; demo, prod and the real app are not yet)
- [ ] Test it by building a fresh AWS account from the script (skipped for now; Arpit will create the fresh account later)
- [ ] Set up four environments, each with its own CloudFront URL: Apoorv dev, Arpit dev, Demo, Production
- [ ] Set `main` as the default branch, one branch per feature, and require the other developer to review every PR (partly done: one approval is required, but admins can bypass it and self-approval is allowed)
- [x] Deploy merges to `main` to dev automatically
- [ ] Gate promotion to Demo and Production behind an email-approved step (partly done: Demo needs approval from you or Apoorv; self-approval is allowed; Production has no workflow yet)
- [x] Add a true/false feature flag for each new feature, and remove it once the feature is stable (the mechanism is in `frontend/src/app/flags.ts`; no flags are in use yet)
- [ ] **Gate:** a fresh AWS account can be set up from the script (not met yet: the fresh-account test is skipped for now)

## Phase 1: Core app (current focus)
- [ ] Email OTP login through Amazon SES, to any email address (WhatsApp is not enabled yet) (partly done: the backend codes and endpoints are built and tested, and the login screen is built; the sign-in session is not yet)
  - TODO: the sender is a personal Gmail address for testing. Change it to a sender on a domain we own (verify the domain in SES, then set SES_FROM_EMAIL on every environment)
  - TODO: the preview deploy workflow replaces all Lambda environment variables on each push, which would remove OTP_SECRET, MAIL_MODE and SES_FROM_EMAIL. Read them from GitHub secrets in the workflow
- [ ] Roles: platform admin (full access), Sadhu Pratinidhi (limited policy) and Aushadhi Admin (reviews all medicine requests and updates their status); home tiles change by role
  - TODO: write down exactly what each role can see and do (the Sadhu Pratinidhi limits and the Aushadhi Admin scope are not yet defined)
- [ ] Bulk Excel upload for sadhus and pratinidhis, with download, edit and re-upload for admins
- [ ] Import the sadhu directory PDF into the Excel template (fix the watermark problem first)
- [ ] Store data as JSON files in S3
- [ ] Link a pratinidhi to one or more sadhus, and update the link when a sadhu's vihar changes
- [ ] Smart search, API caching, and "load more" pagination (partly done: load more is built; smart search and caching are not)
- [ ] Aushadhi flow: confirm the flow, technology and database with Gaurav, then improve it
- [ ] Courier tracking: a Speed Post link built from the tracking ID
- [ ] New entries go in without approval for now
- [ ] **Gate:** the core app is live in production

## Phase 2: Expansion
- [ ] Vaidyaraj consultation (phone, chat or both: **decide**)
- [ ] Global search across sadhu and pratinidhi data, in Hindi and English
- [ ] Photo utility to crawl a partner site for sadhu photos (needs the site owner's written permission first)
- [ ] Volunteer profiles by area and expertise
- [ ] Group rollout: one region first (Hyderabad), then Telangana, then all of India
- [ ] Decide whether new entries need approval, and whose (**decide**)

## Phase 3: Later
- [ ] WhatsApp OTP and messages
- [ ] Voice search
- [ ] Move from JSON files to a database if search speed or simultaneous edits need it

## Open questions
1. Which PDF is the source for sadhu details, and what is the watermark problem?
2. Which website would the photo utility crawl, and do we have written permission?
3. Aushadhi flow, technology and database: confirm with Gaurav.
4. Can one pratinidhi serve two sadhus at once, and who updates the link after a vihar?
5. Are JSON files in S3 enough for search and simultaneous edits, or do we need a database from the start?
6. Vaidyaraj consultation: phone, chat or both?
7. Rollback: tags on `main`, or a separate production branch? Decide before Phase 1 releases.
8. Which AWS account runs production? The roadmap asks for the trust's account. Currently everything is in account 552808407801, which is Arpit's personal account.

## Conflicts with the current repo
- **Direct pushes to `main`.** The roadmap wants PR review for every change. Recent work went through PRs, but earlier history was pushed straight to `main`.
- **Public repo.** It contains the sadhu photos and the platform runtime. The roadmap doesn't say whether that's acceptable.
- **Sadhu phone numbers and photos on the live page.** The roadmap's data source is the directory PDF, which the trust owns. Check that each published photo and number is allowed before anything goes to Demo.
