# Firebase Hosting

**Planned target** · No Firebase project is linked to this repository yet. The current two-page preview runs locally. The steps below are for a future Hosting review after the project is confirmed.

## First preview

1. Confirm the intended Firebase project for Luxury. Use a separate test project for accounts and inventory. Keep unrelated projects separate.
2. From the repository root, check the Firebase CLI with `firebase --version`. Sign in with `firebase login` and confirm the project using `firebase projects:list`.
3. From the reviewed checkout, run `firebase init hosting`. Choose the confirmed project and set the public directory to `public`. Keep both HTML pages by declining the single-page app rewrite. Keep the existing `index.html` if prompted. Skip automatic GitHub deployment for now.
4. Review `firebase.json` and `.firebaserc` before committing. Only customer-facing files belong in `public/`. Keep documentation, private keys, service account files and customer data outside it.
5. Run `firebase emulators:start --only hosting` and use the local address printed by the CLI. Open both /index.html and /catalogue.html directly. Refresh the catalogue, follow Home and Explore all wigs, and check images, filters and shared bag counts on a narrow screen.
6. After review, run `firebase hosting:channel:deploy homepage-review` against the confirmed test project. Check the returned URL on a phone.

**A preview URL is public to anyone who has it.** A Hosting preview can still connect to real backend services. Use sample records and avoid sending real WhatsApp orders. Never assume that a preview isolates customer data.

## Production release · Phase 10

- Confirm the target project and reviewed Git commit. Keep the previous working release available for rollback.
- Verify the WhatsApp draft, manual fulfilment steps and account permissions in the [workflow](WORKFLOW.md). Obtain the owner's go-ahead for live publication.
- Run `firebase deploy --only hosting` for the reviewed Hosting content. Handle database rules and backend deployments separately.
- Check the live homepage, product links, images and bag. Record the release, checks and any failures in the worklog. If a release breaks shopping, restore the previous working Hosting version and verify it.

## Firebase references

- [Get started with Hosting](https://firebase.google.com/docs/hosting/quickstart)
- [Test locally and use preview channels](https://firebase.google.com/docs/hosting/test-preview-deploy)
