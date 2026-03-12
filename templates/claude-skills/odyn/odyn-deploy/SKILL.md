# /odyn-deploy — Railway Deployment

## Description
Deploy ODYN web apps to Railway following the dev-first workflow.

## Steps

1. **Verify branch and CI status**
   - Run `git branch --show-current`
   - Only allow deployment from `dev` (staging) or `main` (production)
   - If on a feature branch, suggest merging to `dev` first
   - Check CI: `gh run list --branch <branch> --limit 3`
   - If CI is failing, STOP and suggest fixing first

2. **Determine deployment target**
   - `dev` branch = staging deployment (auto-deploys on push)
   - `main` branch = production deployment (auto-deploys on push)
   - NEVER deploy directly to production without verifying on staging first

3. **For staging deployment (dev)**
   - Ensure all changes are committed and pushed to `dev`
   - `git push origin dev`
   - Railway auto-deploys — wait for deployment
   - Check logs via Railway MCP: `get-logs` for the target service
   - Verify staging URLs are responding

4. **For production deployment (main)**
   - Confirm staging was verified: "Have you tested on dev?"
   - If yes: merge dev to main
     ```
     git checkout main
     git merge dev
     git push origin main
     ```
   - Railway auto-deploys — monitor deployment
   - Check logs via Railway MCP: `get-logs`

5. **Post-deployment verification**
   - Use Railway MCP `list-deployments` to confirm deployment status
   - Check service health via `list-services`
   - Report deployment URL and status
   - If deployment failed, check logs and suggest fixes

6. **Rollback guidance**
   - If production deploy is broken:
     - `git revert HEAD` on main, push
     - Or use Railway dashboard to redeploy previous version
   - Never force-push to main

## Trigger
- Developer wants to deploy
- Developer explicitly runs `/odyn-deploy`
