# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Policy

Every meaningful change must be recorded under `[Unreleased]` by both human contributors and AI
agents before committing or ending a session. Add one concise bullet under the appropriate section.
Documentation-only work belongs under `Changed`; security fixes belong under `Security`.

## [Unreleased]

### Added

- Initial repository with lightweight agent rules, task board, automation scripts, Git hooks, and
  repository hygiene files.

### Changed

- Shell scripts and Git hooks use strict POSIX `/bin/sh` with `set -eu`.

### Deprecated

### Removed

### Fixed

### Security

- Documented private vulnerability reporting and response targets in `SECURITY.md`.
