# Operations Runbook

## Branch and release policy

- Protect `main` with required checks:
  - CI
  - Security
  - E2E
- Require pull request review before merge.
- Enable auto-merge only when all checks pass.
- Use Release Drafter to maintain release notes.

## Monitoring and alerts

- Exposed metrics endpoint: `/api/v1/metrics`
- Prometheus alert rules: `monitoring/alerts/prometheus-rules.yml`
- Minimum alerts enabled:
  - High p95 latency
  - High 5xx rate
  - Service down

## Backup strategy

- Daily backup command (Windows):
  - `npm run db:backup`
- Restore command:
  - `npm run db:restore -- -BackupFile backups/<file>.dump`
- Validate restore weekly in a non-production database.

## Dependency and security hygiene

- Dependabot weekly updates for npm and GitHub Actions.
- `Security` workflow runs:
  - dependency review (PR)
  - npm audit
  - Trivy filesystem scan

## Incident response (quick)

1. Confirm `/api/v1/health` and `/api/v1/readiness`.
2. Check latest 5xx logs and latency metrics.
3. If deployment-related, rollback to previous image.
4. If data issue, restore from latest successful backup.
