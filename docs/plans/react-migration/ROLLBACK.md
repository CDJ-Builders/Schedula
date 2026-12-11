# Rollback Plan (Phase 8)

## Immediate Rollback
1. **Git Tag:** Tag `pre-react-cutover` marks the exact repository state immediately prior to swapping `frontend/` and `frontend-react/`.
2. **Vercel Rollback:** In Vercel Deployments, promote the previous production deployment, or redeploy from tag `pre-react-cutover`.
3. **Git Revert:** Revert the cutover commit on `dev/react` / `main`:
   ```powershell
   git revert <cutover-commit-sha>
   ```

## Backend Backward Compatibility
- The backend auth update (`b05cb81`) sets `schedula_refresh` (`HttpOnly` cookie) and `schedula_csrf` on `POST /api/login`, **while continuing to return `{ token, refreshToken, user }` in JSON** and accepting `{ refreshToken }` in `req.body` for `POST /api/refresh` and `POST /api/logout`.
- Therefore, the legacy frontend (`frontend-legacy/`) remains 100% compatible with the backend without requiring any database or API rollback.
