# Deployment Runbook

## When to use it

Releasing a validated Flutter build to staging or production app stores.

## Prerequisites

- Merge approval and passing CI (`dart format`, `flutter analyze`, `flutter test`, docs validation).
- Access to Apple App Store Connect, Google Play Console, CI secrets, and signing material.
- Target environment confirmed: `development`, `staging`, or `production`.
- Release version/build number agreed and recorded in `CHANGELOG.md`.

## Environment configuration

Set environment-specific Dart defines before building:

| Dart define | Development | Staging | Production |
| --- | --- | --- | --- |
| `APP_FLAVOR` | `development` | `staging` | `production` |
| `API_URL` | emulator/local API | staging API | production API |

Example production build:

```sh
flutter build appbundle --release \
  --dart-define=APP_FLAVOR=production \
  --dart-define=API_URL=https://api.example.com
```

Never embed secrets in Dart defines or app binaries; keep secrets server-side or in approved secure storage.

## Store release & signing checklist

- [ ] Confirm application ID/bundle ID is final (replace `com.example.{{dartName}}`).
- [ ] Confirm app version/build number, icons, splash, permissions, and store metadata.
- [ ] Confirm Dart defines (`APP_FLAVOR`, `API_URL`) match the target release environment.
- [ ] Confirm Android signing is configured: upload keystore, `key.properties`/Gradle signing, and Play App Signing.
- [ ] Confirm iOS signing is configured: Apple Developer team, certificates, provisioning profiles, and Xcode signing.
- [ ] Confirm no signing material or secrets are committed (keystores, `key.properties`, `.p12`, `.mobileprovision`, `.env`, tokens).
- [ ] Run verification: `dart format --output=none --set-exit-if-changed .`, `flutter analyze`, `flutter test`.
- [ ] Build signed artifacts: `flutter build appbundle --release ...` and/or `flutter build ipa --release ...`.
- [ ] Smoke test signed artifacts on real devices and TestFlight/Internal testing track.
- [ ] Submit store metadata/privacy details and publish through the appropriate store track.
- [ ] Verify crash monitoring, API health, and key user flows after release.

## Procedure

1. Confirm target stage, version/build number, and release commit.
2. Verify CI is green and changelog/release notes are ready.
3. Build release artifacts with the correct Dart defines.
4. Install and smoke test signed artifacts.
5. Submit to Google Play / App Store.
6. Monitor crashes, API errors, and key flows during the observation window.

## Verification

- Signed build installs and launches on target platforms.
- App uses the intended `APP_FLAVOR` and `API_URL`.
- Auth, navigation, and critical user flows pass smoke tests.
- Crash/error monitoring shows no release-blocking regressions.

## Rollback

Halt rollout, revert to the previous approved store release/build, and document the incident. If backend compatibility is involved, coordinate API rollback with the backend runbook.

## Escalation

Contact the mobile owner/release manager and record the incident, request IDs, and affected build in `docs/local/agent-context/` notes if work continues across sessions.
