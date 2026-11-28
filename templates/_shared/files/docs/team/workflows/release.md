# Release Workflow

## Preconditions

- The target version follows Semantic Versioning and has a `v*.*.*` tag (or a manual dispatch with
  a semantic `version` input).
- `CHANGELOG.md` contains a dated `## [version]` section with every `[Unreleased]` entry moved into
  the correct category.
- All CI gates are green: `STRICT=1` docs validation, PR title check, static analysis, and tests
  with coverage.
- Security audits and SBOM generation in `.github/workflows/security.yml` have no unresolved
  high/critical findings.
- The deployment target, rollback plan, and on-call owner are recorded in
  [deployment](../runbooks/deployment.md).

## Steps

1. **Freeze scope.** Confirm the release branch or tag contains only reviewed changes linked to
   `TASK.md`.
2. **Prepare the changelog.** Move `[Unreleased]` entries to `## [version] - YYYY-MM-DD`, add the
   release date, and leave a fresh empty `[Unreleased]` header with all standard sections.
3. **Verify documentation.** Run `STRICT=1 sh scripts/validate-docs.sh` and
   `MAIN=1 sh scripts/validate-docs.sh` locally.
4. **Verify runtime checks.** Run lint, format, type check, build, and tests with coverage. Record
   results in the PR description.
5. **Tag.** Create and push an annotated tag `vX.Y.Z`. The release workflow validates the changelog
   section and publishes the GitHub release with generated notes.
6. **Deploy.** Follow the deployment runbook with the reviewed artifact; announce the release in the
   team channel and watch SLO dashboards from [SLA and NFRs](../project/sla-and-nfrs.md).
7. **Attach evidence.** Attach the SBOM artifact from the security workflow to the release and
   confirm `NOTICE` matches shipped dependencies.

## Version tags and automation

- `v*.*.*` pushes trigger `.github/workflows/release.yml`: semantic version validation, changelog
  verification, docs gate, and GitHub release publication.
- Main pushes and releases trigger SBOM generation in `.github/workflows/security.yml`.
- A failed verification step blocks publication; fix the changelog or docs and re-run the workflow.

## Rollback

If health checks or SLOs degrade after deployment, execute the rollback section of
[deployment](../runbooks/deployment.md), mark the release as failed in `CHANGELOG.md`, and open a
`fix:` or `hotfix/` task in `TASK.md`. Write an incident note when user impact crossed an SLO.

## Completion

- Task moved to **Completed Tasks** in `TASK.md` with the release tag referenced.
- Changelog section dated and linked from the release notes.
- Local agent handoff updated (git-ignored) with verification results and follow-ups.
- Review SLA and escalation contacts are unchanged; see `../../../CONTRIBUTING.md` and
  `../../../SUPPORT.md`.
