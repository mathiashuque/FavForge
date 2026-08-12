# Production hardening runbook

The repository implements bounded processing, privacy-safe structured events, and consistent JSON errors. The following provider-side controls still must be enabled in Vercel preview/staging and production; they cannot be activated by application code without project credentials.

## Rate limits

Create separate edge/WAF rules, scoped to `POST` requests:

| Route | Burst policy | Sustained policy | Key |
| --- | --- | --- | --- |
| `/api/v1/generate` | 5 requests per minute | 30 requests per hour | trusted client IP |
| `/api/v1/check` | 10 requests per minute | 60 requests per hour | trusted client IP |

Return `429` with `Content-Type: application/json` and the existing body shape:

```json
{"error":{"code":"RATE_LIMITED","message":"Too many requests. Try again later.","details":[]}}
```

The edge rule must reject before invoking the function. Do not log request bodies, filenames, source bytes, target URLs, signed URLs, or the raw IP used as the rate-limit key.

Staging verification:

1. Send requests until each short-window policy is exceeded.
2. Confirm the excess request is `429` JSON and that Vercel function invocation counts do not increase.
3. Confirm a rejection metric is present without URL/image dimensions.
4. Repeat after the window resets and confirm normal requests recover.

## Metrics and alerts

`src/lib/observability/metrics.ts` emits JSON events that contain only aggregate values. Configure a log drain or provider metric extraction for:

- `generation.completed`: duration, source count/bytes, output file count/ZIP bytes, dark-role flag.
- `generation.failed`: duration, aggregate sizes, stable error code and HTTP status.
- `checker.completed`: duration, summary status and finding counts.
- `checker.failed`: duration, stable error code and HTTP status.
- opportunistic cleanup logs: scanned/deleted/has-more counts.
- edge rate-limit rejection counts for each route.

Start with these alerts and tune them from measured traffic:

- generation or checker 5xx rate above 2% for 10 minutes;
- either route p95 duration above 10 seconds or p99 above 18 seconds;
- any checker execution above its 20-second application budget plus platform shutdown tolerance;
- generation p99 ZIP size above 3.5 MB;
- cleanup reports `hasMore=true` for three consecutive successful generations;
- unusual 429 growth compared with the prior seven-day baseline.

No metric dimension may contain a website URL, filename, signed URL, storage pathname, uploaded bytes, raw request body, or raw client IP.

## Deployment checklist

- Configure `BLOB_READ_WRITE_TOKEN` and `SITE_URL` from `.env.example`.
- Enable both rate-limit policies and verify them in staging.
- Connect the structured log metrics and alerts above.
- Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, and `npm run test:e2e` from a clean checkout.
- Verify the security response headers and the bounded opportunistic cleanup in the deployed environment.
