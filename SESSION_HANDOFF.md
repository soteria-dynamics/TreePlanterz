# TreePlanterz Session Handoff - February 1, 2026

## Current Status: ~98% Complete

### What's Done

**Backend (100%)**
- Express + TypeScript API on port 3002
- PostgreSQL database on port 5433 (Docker)
- Auth endpoints: signup, login, profile, shift update
- Entry submission, leaderboard, quotes, species endpoints
- Property-based tests (15/15 passing)
- Systemd service: `treeplanterz-backend.service`

**Web Frontend (100%)**
- Next.js app on port 3003
- Auth context with localStorage persistence
- Components: LoginForm, EntryForm, ShiftDisplay, Leaderboard, QuoteDisplay
- Systemd service: `treeplanterz-frontend.service`

**React Native Android App (100%)**
- Full native port (not WebView wrapper)
- All components ported to React Native
- APK built: `/opt/soteria_global/apps/treeplanterz/mobile-app/android/app/build/outputs/apk/release/app-release.apk`
- APK also at: `/opt/soteria_global/apps/treeplanterz/frontend/public/TreePlanterz.apk`

**Deployment**
- Cloudflared ingress added to `/home/soteria/.cloudflared/soteria-hub.yml`:
  ```yaml
  - hostname: treeplanterz.soteriacovenant.org
    service: http://localhost:3003
  ```
- CNAME added on Cloudflare (user confirmed)
- Cloudflared restarted (`sudo systemctl restart cloudflared-hub`)

### What's Pending

1. **DNS Setup** - CNAME record needed: `treeplanterz` → `b98ed272-d531-4adf-9d9b-37ff4cb15090.cfargotunnel.com`
2. **iOS Build** - Not done yet (would need Xcode/Mac)

### Recently Completed

- **APK Signing** - Release keystore created, APK properly signed with:
  - CN=TreePlanterz, OU=Apps, O=Soteria Global
  - Keystore: `mobile-app/android/app/treeplanterz-release.keystore`
  - Password: `TreePlanterz2026!`

### Quick Commands

```bash
# Check services
sudo systemctl status treeplanterz-backend treeplanterz-frontend

# Restart services
sudo systemctl restart treeplanterz-backend treeplanterz-frontend

# Check cloudflared
sudo systemctl restart cloudflared-hub

# Rebuild APK
cd /opt/soteria_global/apps/treeplanterz/mobile-app/android
ANDROID_HOME=/home/soteria/Android ./gradlew assembleRelease
```

### URLs

- **Website**: https://treeplanterz.soteriacovenant.org (once DNS propagates)
- **APK Download**: https://treeplanterz.soteriacovenant.org/TreePlanterz.apk
- **Local Frontend**: http://localhost:3003
- **Local Backend**: http://localhost:3002

### Key Files

```
/opt/soteria_global/apps/treeplanterz/
├── backend/                    # Express API
├── frontend/                   # Next.js web app
│   └── public/TreePlanterz.apk # APK for download
├── mobile-app/                 # React Native app
│   └── android/app/build/outputs/apk/release/app-release.apk
├── treeplanterz-backend.service
├── treeplanterz-frontend.service
└── docker-compose.yml          # PostgreSQL
```

### Database Credentials

- Host: localhost:5433
- Database: treeplanterz
- User: treeplanterz
- Password: `Elminster123!Torgrim123!`

### Test Account

- Email: test@example.com
- Password: password123

---
**Session Date**: February 1, 2026
**Last Action**: Built React Native APK, made available for download
