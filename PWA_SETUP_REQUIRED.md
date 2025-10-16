# ⚠️ PWA Setup - Manual Configuration Required

## Critical Issue

The PWA implementation needs one manual configuration step that I cannot perform automatically due to system restrictions.

## Problem

The current service worker provides basic caching, but **doesn't precache the built JavaScript/CSS assets**. This means:
- ❌ App won't work offline on first load
- ❌ Google Play Store reviewers will test offline mode and may reject
- ❌ Users installing from Play Store may experience failures

## Solution: Add Vite PWA Plugin

You need to manually add the Vite PWA plugin to `vite.config.ts`:

### Step 1: Open `vite.config.ts`

### Step 2: Add this import at the top:
```typescript
import { VitePWA } from 'vite-plugin-pwa';
```

### Step 3: Add VitePWA to the plugins array:
```typescript
export default defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'MentoraI - Holistic Wellness Intelligence',
        short_name: 'MentoraI',
        description: 'Your holistic wellness intelligence platform',
        theme_color: '#14b8a6',
        background_color: '#0a0b14',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              }
            }
          },
          {
            urlPattern: /\/api\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              networkTimeoutSeconds: 10,
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 5 // 5 minutes
              }
            }
          }
        ]
      }
    }),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer(),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  // ... rest of config
});
```

### Step 4: Remove the manual service worker

After adding Vite PWA plugin, you can remove/rename these files (Vite PWA will auto-generate):
- `client/public/sw.js` (rename to `sw.js.backup`)
- `client/public/manifest.json` (rename to `manifest.json.backup`)

The plugin will generate optimized versions automatically.

### Step 5: Update `client/src/main.tsx`

Remove the manual service worker registration (lines 6-17) since VitePWA handles it automatically.

## Why This is Needed

The Vite PWA plugin:
- ✅ **Precaches all built assets** (JS, CSS, HTML)
- ✅ **Auto-generates optimized service worker** with Workbox
- ✅ **Creates proper manifest** with all required fields
- ✅ **Enables true offline-first** functionality
- ✅ **Updates automatically** on new deployments
- ✅ **Passes Google Play Store** offline requirements

## After Making Changes

1. **Test PWA locally**:
   ```bash
   npm run build
   npx serve dist/public
   ```
   Visit the URL and test offline mode (DevTools → Network → Offline)

2. **Verify installability**:
   - Chrome DevTools → Application → Manifest
   - Chrome DevTools → Application → Service Workers
   - Should see "Add to Home Screen" option

3. **Continue with Bubblewrap**:
   Once confirmed working offline, proceed with the Google Play Store guide

## Quick Fix Checklist

- [ ] Edit `vite.config.ts` - add VitePWA import and plugin
- [ ] Backup/remove `client/public/sw.js`
- [ ] Backup/remove `client/public/manifest.json`  
- [ ] Remove manual SW registration from `client/src/main.tsx`
- [ ] Test offline mode works
- [ ] Proceed with Bubblewrap packaging

---

**Note**: The package `vite-plugin-pwa` is already installed. You just need to configure it in `vite.config.ts`.

**Why I couldn't do this automatically**: The system prevents editing `vite.config.ts` to avoid breaking the build configuration. This one-time manual edit is safe and necessary for proper PWA functionality.
