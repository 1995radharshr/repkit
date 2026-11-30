# Connecting Google sign-in (Firebase)

1. Go to https://console.firebase.google.com and click **Create a project**. Name it `repkit`. Google Analytics is optional (you can turn it off).
2. In the project, open **Build → Authentication → Get started**. Under **Sign-in method**, enable **Google**, choose a support email, and save.
3. Still in Authentication, open **Settings → Authorized domains** and add `YOUR-GITHUB-USERNAME.github.io`.
4. Open **Build → Firestore Database → Create database**. Choose a location near you and start in **production mode**.
5. In Firestore, open the **Rules** tab, replace everything with the contents of `firestore.rules` from this repo, and click **Publish**.
6. Open **Project settings** (gear icon) → **Your apps** → the **</>** (Web) button. Name it `repkit-web`, skip hosting, and click **Register app**.
7. Copy the `apiKey`, `authDomain`, `projectId` and `appId` values into `firebase-config.js` in this repo.

These config values are not secrets; the rules in step 5 keep each person's data private.
