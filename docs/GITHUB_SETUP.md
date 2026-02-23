# GitHub Setup (Final Step)

## 1) Required checks and branch protection

Prerequisites:

- GitHub CLI (`gh`) installed and authenticated.
- A token with admin access in `GITHUB_TOKEN`.

Run:

```powershell
$env:GITHUB_TOKEN = '<your_token>'
powershell -ExecutionPolicy Bypass -File scripts/apply-branch-protection.ps1 -Repo '<owner>/<repo>' -Branch 'main'
```

## 2) CODEOWNERS

Configured in `.github/CODEOWNERS` as:

```text
* @ykaro4401
```

## 3) Enable workflows

Verify these workflows are enabled in GitHub Actions:

- `CI`
- `Security`
- `E2E`
- `Release Drafter`

## 4) Dependabot

Dependabot is configured in `.github/dependabot.yml`.
Enable security updates in repository settings.
