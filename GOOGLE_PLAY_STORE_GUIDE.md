# Google Play Store Submission Guide for MentoraI

## ✅ Step 1: PWA Setup (COMPLETED)

Your app is now a Progressive Web App with:
- ✅ `manifest.json` with app metadata
- ✅ App icons (192x192 and 512x512)
- ✅ Service worker with proper caching strategy
- ✅ PWA meta tags in index.html
- ✅ Navigation fallback for SPA routes
- ✅ GET-only caching (no POST/PUT errors)

**Note**: The service worker provides basic offline support. Assets are cached as they're accessed. For production deployment, the built app will have better offline capabilities.

---

## 📱 Step 2: Publish Your App on Replit

1. **Click the "Publish" button** in your Replit workspace
2. **Get your live HTTPS URL** (e.g., `https://your-app-name.replit.app`)
3. **Test the PWA** by visiting the URL on your mobile device
   - You should see an "Add to Home Screen" option in browser menu

---

## 🔧 Step 3: Install Prerequisites (On Your Local Machine)

### Install Node.js (if not already installed)
- Download from: https://nodejs.org/
- Version 16+ required

### Install Bubblewrap CLI
```bash
npm install -g @bubblewrap/cli
```

### Install JDK 8
- Bubblewrap will auto-download if needed
- Or download manually from: https://adoptopenjdk.net/

---

## 📦 Step 4: Create Android App with Bubblewrap

### Initialize TWA Project
```bash
bubblewrap init --manifest=https://your-app-name.replit.app/manifest.json
```

You'll be prompted for:
- **Domain**: `your-app-name.replit.app`
- **Package ID**: `com.mentorai.app` (or your preferred reverse domain)
- **Application Name**: `MentoraI`
- **Display Mode**: `standalone`
- **Status Bar Color**: `#14b8a6`
- **Icon URLs**: Will auto-detect from manifest

### Build the Android Package
```bash
cd mentorai  # or your project name
bubblewrap build
```

This creates:
- `app-release-signed.apk` (for testing)
- `app-release-bundle.aab` (for Play Store)

---

## 🔐 Step 5: Setup Digital Asset Links

### 1. Bubblewrap will generate `assetlinks.json`
### 2. Upload it to Replit

Create a folder structure in your Replit project:
```
client/public/.well-known/assetlinks.json
```

Copy the contents from Bubblewrap's generated file.

### 3. Verify it's accessible
Visit: `https://your-app-name.replit.app/.well-known/assetlinks.json`

The file should look like:
```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "com.mentorai.app",
    "sha256_cert_fingerprints": ["YOUR_CERT_FINGERPRINT"]
  }
}]
```

---

## 🏪 Step 6: Google Play Console Setup

### Create Developer Account
1. Go to: https://play.google.com/console
2. Pay $25 one-time registration fee
3. Complete account verification

### Create New App
1. Click "Create App"
2. Fill in:
   - **App name**: MentoraI
   - **Default language**: English (US)
   - **App or game**: App
   - **Free or paid**: Free
3. Complete declarations (privacy policy, content rating, etc.)

### Prepare Store Assets

#### Required:
- **App icon**: 512x512px PNG (already have in `client/public/icon-512.png`)
- **Feature graphic**: 1024x500px PNG (need to create)
- **Screenshots**: 
  - Minimum 2 phone screenshots
  - Recommended 8 total (phone + tablet)
  - Format: PNG or JPEG, 16:9 or 9:16 aspect ratio

#### Recommended:
- Short description (80 chars max)
- Full description (4000 chars max)
- Privacy policy URL

---

## 📤 Step 7: Upload to Play Store

### Internal Testing Track (Start Here)
1. Go to "Release" → "Testing" → "Internal Testing"
2. Click "Create new release"
3. Upload `app-release-bundle.aab`
4. Add release notes
5. Save and review
6. Click "Start rollout to Internal testing"

### Testing on Device
1. Add yourself as internal tester
2. Get the opt-in URL
3. Accept invitation on your Android device
4. Download and test the app

### Content Rating
1. Go to "Policy" → "App content"
2. Complete questionnaire
3. Apply rating

### Pricing & Distribution
1. Select countries (or worldwide)
2. Confirm content guidelines
3. Save

---

## 🚀 Step 8: Move to Production

Once tested:
1. Go to "Release" → "Production"
2. Create new release
3. Upload same `app-release-bundle.aab`
4. Add release notes
5. Review and submit for approval

**Review time**: 
- First submission: 3-7 days
- Updates: 1-3 days

---

## 🔄 Future Updates

### Update Your App:
1. Make changes in Replit
2. Publish updated version
3. Run: `bubblewrap update`
4. Run: `bubblewrap build`
5. Upload new AAB to Play Console

### Important:
- Keep your signing keystore safe!
- Increment version code each release
- Test on internal track first

---

## 📋 Quick Checklist for Tomorrow

- [ ] Publish app on Replit and get HTTPS URL
- [ ] Install Bubblewrap CLI: `npm install -g @bubblewrap/cli`
- [ ] Run: `bubblewrap init --manifest=https://your-url/manifest.json`
- [ ] Run: `bubblewrap build`
- [ ] Create `.well-known/assetlinks.json` in Replit
- [ ] Create Google Play Developer account ($25)
- [ ] Create app listing in Play Console
- [ ] Prepare screenshots and graphics
- [ ] Upload AAB to Internal Testing track
- [ ] Test on Android device
- [ ] Submit to Production

---

## 🆘 Troubleshooting

### "Site association failed"
- Verify `assetlinks.json` is accessible
- Check certificate fingerprint matches

### "App crashes on launch"
- Ensure Chrome browser is installed on device
- TWA requires Chrome 72+

### "Just wrapping a website" rejection
- Ensure service worker works
- Add offline functionality
- Highlight native-like features

---

## 📚 Resources

- Bubblewrap: https://github.com/GoogleChromeLabs/bubblewrap
- PWA Builder: https://www.pwabuilder.com
- Google TWA Guide: https://developers.google.com/codelabs/pwa-in-play
- Play Console: https://play.google.com/console

---

## 🎯 Current Status

✅ **Completed**:
- PWA manifest created
- Service worker implemented  
- App icons generated
- Meta tags added

🔄 **Next Steps**:
1. Publish on Replit
2. Run Bubblewrap
3. Upload to Play Store

Good luck with your submission! 🚀
