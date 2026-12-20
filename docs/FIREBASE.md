# Firebase Hosting

**Planned target** · No Firebase project is linked to this repository yet. The first preview follows the homepage exercise in Phase 2. These are instructions for a future session.

## First preview

1. Confirm the intended Firebase project for Luxury. Use a separate test project when testing services that handle orders or payments. Keep unrelated projects separate.
2. From the repository root, check the Firebase CLI with `firebase --version`. Sign in with `firebase login` and confirm the project using `firebase projects:list`.
3. After committing the first HTML page, run `firebase init hosting`. Choose the confirmed project and set the public directory to `public`. For our planned HTML pages, decline the single-page app rewrite. Keep the existing `index.html` if prompted. Skip automatic GitHub deployment for now.
4. Review `firebase.json` and `.firebaserc` before committing. Only customer-facing files belong in `public/`. Keep documentation, private keys, service account files and customer data outside it.
5. Run `firebase emulators:start --only hosting` and use the local address printed by the CLI. Check navigation, image paths and the layout on a narrow screen.
6. After review, run `firebase hosting:channel:deploy homepage-review` against the confirmed test project. Check the returned URL on a phone.

**A preview URL is public to anyone who has it.** A Hosting preview can still connect to real backend services. Use sample records and test payment settings. Never assume that a preview isolates customer data.

## Production release · Phase 10

- Confirm the target project and reviewed Git commit. Keep the previous working release available for rollback.
- Verify the checkout and fulfilment checks in the [roadmap](ROADMAP.md). Obtain the owner's go-ahead for live publication.
- Run `firebase deploy --only hosting` for the reviewed Hosting content. Handle database rules and backend deployments separately.
- Check the live homepage, product links, images and bag. Record the release, checks and any failures in the worklog. If a release breaks shopping, restore the previous working Hosting version and verify it.

## Firebase references

- [Get started with Hosting](https://firebase.google.com/docs/hosting/quickstart)
- [Test locally and use preview channels](https://firebase.google.com/docs/hosting/test-preview-deploy)
