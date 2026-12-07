## Summary

- What changed and why?

## Verification Checklist

- [ ] Zero runtime dependencies (`package.json` `"dependencies"` omitted/empty)
- [ ] Zero personal OS paths, employer/CRO proprietary SOP codes, or real PHI/PII
- [ ] Never hand-edited `skills/` directly (`npm run build` executed cleanly)
- [ ] `npm run preflight` passes (`build`, `validate`, `eval:calibrate -- --check`, `test`)
- [ ] `npm run build:docs` updated `docs/` cleanly if guides/rules/evals changed
