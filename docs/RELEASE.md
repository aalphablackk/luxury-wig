# Deploy bcee_hairluxe manually from Windows CMD

[GitHub repository](https://github.com/aalphablackk/luxury-wig) · [Actions](https://github.com/aalphablackk/luxury-wig/actions/workflows/test.yml) · [Firebase Hosting](https://console.firebase.google.com/project/bceehairluxe/hosting) · [Admin dashboard](https://bceehairluxe.web.app/admin)

The production project is `bceehairluxe`. Local emulators use `demo-bceehairluxe`. GitHub runs tests on pull requests and on pushes to `main`. It does not publish anything. The person running the deploy command must have Firebase project permissions. Shop dashboard access alone does not grant this ability.

Run commands in **Command Prompt**, one block at a time. Stop on errors. Do not run `firebase init` in this repository. The required configuration is already committed.

## Existing computer

Use this path for the existing Windows checkout. The first command changes drive and folder together.

```bat
cd /d C:\luxury-wig\luxury-wig
git status --short
```

If files are listed, review and preserve your work before switching branches. For a clean checkout run the following.

```bat
git fetch origin
git switch main
git pull --ff-only origin main
git rev-parse HEAD
git rev-parse origin/main
```

Both commit IDs must match. Confirm the same commit has a green **Storefront tests** run on `main`. If there is no local main branch, use `git switch --track origin/main` once.

```bat
npm ci --ignore-scripts
npm ci --prefix tests/firestore --ignore-scripts
npm test
npx --no-install firebase login:list
```

If the right Firebase account is listed, continue to [Publish the release](#publish-the-release). Otherwise complete the sign-in instructions below. Both dependency installs are needed on a fresh checkout or when their lockfiles change. The first installs the pinned CLI and the second provides the Firebase browser libraries.

## First setup on another computer

Install Git and Node.js 24 with npm. The complete local test suite additionally uses Java 25 and Python 3.12. Check PATH in a new CMD window.

```bat
git --version
node --version
npm --version
java -version
python --version
```

For a new clone only, choose an empty destination. Skip this block if the repository already exists.

```bat
mkdir C:\luxury-wig
cd /d C:\luxury-wig
git clone --branch main https://github.com/aalphablackk/luxury-wig.git
cd luxury-wig
npm ci --ignore-scripts
npm ci --prefix tests/firestore --ignore-scripts
npx --no-install firebase --version
```

### Sign in to Firebase

```bat
npx --no-install firebase login
npx --no-install firebase login:list
npx --no-install firebase projects:list
```

Complete sign-in in your browser. Verify the account has access to `bceehairluxe`. If the session has expired, use `npx --no-install firebase login --reauth`. No Google Cloud workload identity setup, GitHub deployment secret or service account key is needed.

## Local testing

For fast checks run `npm test`. To reproduce GitHub's complete suite, install Playwright once and close other running emulators first.

```bat
python -m pip install -r tests/requirements.txt
python -m playwright install chromium
npm run test:ci
```

Individual commands are `npm run test:layout`, `npm run test:firebase`, `npm run test:accounts`, `npm run test:photos` and `npm run test:backups`. Run `npm run test:emulators` for all Firebase suites. They start and stop disposable demo instances. Never point these tests at live data.

For an interactive preview, start this command in one terminal and leave it running.

```bat
npm run prepare:sdk
npx --no-install firebase emulators:start --only auth,firestore,hosting --project demo-bceehairluxe --import=..\wig-emulator-data --export-on-exit
```

On first launch without a saved directory, replace `--import=..\wig-emulator-data --export-on-exit` with `--export-on-exit=..\wig-emulator-data`. Stop with Ctrl+C and wait for the export before closing the window. For a manual snapshot while the first terminal is still running, use another CMD window and an unused destination.

```bat
cd /d C:\luxury-wig\luxury-wig
npx --no-install firebase emulators:export ..\wig-demo-snapshot --project demo-bceehairluxe
```

Open the [demo storefront](http://127.0.0.1:5000/?emulator=1), [demo dashboard](http://127.0.0.1:5000/admin) and [Emulator UI](http://127.0.0.1:4000/). Follow [test account setup](ADMIN-TEST.md). Demo exports do not back up the live database.

## Publish the release

Before the first release with shared editing, inspect `access/admin` in [Firestore](https://console.firebase.google.com/project/bceehairluxe/firestore). Any existing active admin will gain product and branding access. Suspend an old or unverified assignment before releasing. Preserve `access/owner`. Compare the live rules with [firestore.rules](../firestore.rules) and save any console-only changes privately before replacing them. Note the current Hosting release for rollback.

For the shared editor update, publish **both** Firestore rules and Hosting from the checked main commit.

```bat
npx --no-install firebase deploy --only firestore:rules,hosting --project bceehairluxe
```

The Hosting hook generates metadata and copies the browser SDK into `public/demo-sdk`. Check for successful rules release, Hosting release and **Deploy complete**. If one component fails, check which was already released. Correct the cause before retrying. A deployment does not create administrators or upload local emulator data.

For a future release limited to HTML, CSS, images or JavaScript with unchanged permissions, use this instead.

```bat
npx --no-install firebase deploy --only hosting --project bceehairluxe
```

## Add the second administrator

1. Have the trusted person create an account at [the shop](https://bceehairluxe.web.app/) using **Log in → Create account** with email and password. They choose their own password. If they already use email/password, reuse their account.
2. Open [Authentication → Users](https://console.firebase.google.com/project/bceehairluxe/authentication/users). Confirm the email and the person's control of the account. Copy the production **User UID**. Do not use a display name, email address or emulator UID.
3. In [Firestore Database → Data](https://console.firebase.google.com/project/bceehairluxe/firestore), open the default database and the existing **access** collection. Leave the **owner** document unchanged.
4. Choose **Add document** and type **admin** as the document ID. If that document exists, verify who owns it before changing anything. Only one second administrator is supported. Set these two fields and save.

| Field | Firebase type | Value |
| --- | --- | --- |
| `uid` | string | The second person's exact UID |
| `active` | boolean | true |

5. Have the person sign in privately at [the dashboard](https://bceehairluxe.web.app/admin). Verify the administrator label, product editor, branding form and read-only WhatsApp number. The Save number and Disable checkout buttons must be absent. Cloudinary's picker separately requires authorized media access.
6. To suspend the role, set `access/admin.active` to boolean false. Existing sessions lose protected reads and writes. Do not share your owner login or give the person project IAM access.

Both roles can add, publish, unpublish and delete products, edit draft inventory, update prices and stock, and publish branding, social links and policy text. Only the owner can set or disable the WhatsApp destination. The old `canManageCheckout` flag no longer grants permission. No role field belongs in Authentication.

## Verify and recover

The [owner backup panel](BACKUPS.md) is a Hosting-only update for shops already running the shared-editor rules. Use the combined deployment command if you have not yet published those rules. After release, sign in as the owner, download a first copy and preview it without restoring. Check the panel stays hidden for the second administrator.

- Open the [home page](https://bceehairluxe.web.app/) and [catalogue](https://bceehairluxe.web.app/catalogue.html) in a private window. Hard refresh with Ctrl+F5 if an old dashboard is cached.
- Check a guest order preview, then verify the WhatsApp destination without sending. Check a normal customer cannot enter the dashboard. Confirm the owner still has checkout controls.
- For a website rollback, select a previous working release under Firebase Hosting release history. Restore matching rules separately if required. Earlier rules may allow checkout delegation, so deactivate the second admin before reverting permissions.
- To restore a reviewed previous rules revision, start from a clean working tree. Create a recovery branch and replace the example revision with the actual known-good commit. Inspect the diff, run the rules tests and review the recovery through a pull request before publishing from main.

```bat
git switch -c fix/restore-reviewed-rules
git log --oneline -- firestore.rules
set /p GOOD_COMMIT=Enter reviewed commit ID:
git restore --source=%GOOD_COMMIT% -- firestore.rules
git diff -- firestore.rules
npm run test:firebase
git add firestore.rules
git commit -m "Restore reviewed Firestore rules"
git push -u origin fix/restore-reviewed-rules
```

A Hosting rollback does not restore user data, stock or photos. See the [operations handover](HANDOFF.md) for data locations. On a shared development computer use `npx --no-install firebase logout` when finished.

## Future code changes

Start from a clean, up-to-date main checkout. Choose a descriptive branch and stage only the files you intended to change. This example updates documentation.

```bat
git switch main
git pull --ff-only origin main
git switch -c docs/update-shop-guide
```

After editing the guide, run the checks and push the branch.

```bat
git diff --check
npm test
git add docs/RELEASE.md
git diff --cached
git commit -m "Update shop release guide"
git push -u origin docs/update-shop-guide
```

Open a [pull request](https://github.com/aalphablackk/luxury-wig/compare) targeting main. Review the changes and wait for green checks. After merging, pull main and confirm its checks pass. Only publish when a release is intended. Documentation-only changes need no Firebase deployment.
