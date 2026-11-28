# Deployment Runbook

## When to use it

Releasing a validated Expo/React Native build to staging or production app stores.

## Prerequisites

- Merge approval and passing CI (`lint`, `format:check`, `typecheck` when present, tests, docs validation).
- Access to EAS, Apple App Store Connect, Google Play Console, and the secret manager.
- Target environment confirmed: `development`, `staging`, or `production`.
- Release version/build number agreed and recorded in `CHANGELOG.md`.

## Environment configuration

Set environment-specific values before building:

| Variable | Development | Staging | Production |
| --- | --- | --- | --- |
| `EXPO_PUBLIC_APP_ENV` | `development` | `staging` | `production` |
| `EXPO_PUBLIC_API_URL` | local/dev API | staging API | production API |
| `EXPO_PUBLIC_APP_NAME` | app name/dev | app name/staging | app name |

Use EAS build profiles and CI secrets to inject the correct values. Never bundle secrets in `EXPO_PUBLIC_*` variables.

## Store release & signing checklist

- [ ] Confirm bundle identifier / Android package is final (replace `com.example.*`).
- [ ] Confirm app version, build number/versionCode, icons, splash, permissions, and store metadata.
- [ ] Confirm environment flavor/stage config (`EXPO_PUBLIC_APP_ENV`, `EXPO_PUBLIC_API_URL`) matches the target release.
- [ ] Confirm iOS signing credentials (App Store Connect API key/certificates/provisioning profiles) are configured in EAS/CI secrets.
- [ ] Confirm Android signing credentials (upload keystore / Play App Signing) are configured in EAS/CI secrets.
- [ ] Confirm no signing material or secrets are committed (`.p12`, `.mobileprovision`, keystores, `.env`, tokens).
- [ ] Run verification: `{{pm}} run lint`, `{{pm}} run format:check`, `{{pm}} run typecheck --if-present`, `{{pm}} test`, `{{pm}} run doctor`.
- [ ] Build signed artifact: `npx eas-cli build --profile <profile> --platform all`.
- [ ] Smoke test the signed build on physical devices and TestFlight/Internal App Sharing.
- [ ] Submit release: `npx eas-cli submit --profile <profile> --platform all`.
- [ ] Verify store rollout, crash monitoring, and key user flows after release.

## Procedure

1. Confirm the target stage, app version, and build number.
2. Verify CI is green and the release commit is tagged/identified.
3. Confirm env vars and EAS profile map to the intended stage.
4. Build release artifacts with EAS.
5. Install and smoke test the signed artifact.
6. Submit to the appropriate store track.
7. Monitor crashes, API errors, and key flows during the observation window.

## Verification

- Signed build installs and launches on target platforms.
- API requests hit the intended environment and include expected behavior.
- Auth, navigation, and critical user flows pass smoke tests.
- Crash/error monitoring shows no release-blocking regressions.

## Rollback

Halt rollout, revert to the previous approved store release/build, and document the incident. If backend compatibility is involved, coordinate API rollback with the backend runbook.

## Escalation

Contact the mobile owner/release manager and record the incident, request IDs, and affected build in `docs/local/agent-context/` notes if work continues across sessions.
