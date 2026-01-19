# Webhook signature verification for identity verification callbacks

Verify that an identity verification callback really came from your provider, and that it is not a replay.

## Why

Verification results often arrive by webhook: approved, rejected, manual review. If that endpoint trusts the body, anyone who finds the URL can approve themselves. The standard defence is a signature header that carries a timestamp and an HMAC of the timestamp and the raw body. This is that check, with a replay window and a constant-time compare, plus the matching signer for tests.

## Try it

Needs Node 18 or newer, no dependencies. From the repository folder:

```bash
cd verify-webhook-hmac-signature
npm test
```

## Example

```js
import { verifySignature } from "./src/index.js";

const result = verifySignature(
  "{\"event\":\"verification.approved\",\"id\":\"evt_123\"}",
  "whsec_test_secret",
  "t=1700000000,v1=849576c5df7ea672b19d61d2d27cded50ebb36809fb4ace31f4f7edb3c861139",
  1700000100,
);
console.log(result);
```

Result:

```json
{
  "valid": true,
  "reason": null,
  "timestamp": 1700000000
}
```

Or from the command line:

```bash
node bin/cli.js '{"event":"verification.approved","id":"evt_123"}' 'whsec_test_secret' 't=1700000000,v1=849576c5df7ea672b19d61d2d27cded50ebb36809fb4ace31f4f7edb3c861139' 1700000100
```

## How it works

- The header looks like `t=1700000000,v1=<hex>` and may carry several `v1` values, which is how secret rotation works.
- The signed string is the timestamp, a dot and the raw request body, with HMAC-SHA256 and your shared secret.
- The signature is compared in constant time, and the timestamp has to be within the tolerance window (300 seconds by default).
- `sign_payload` produces the same header, so you can write tests and local fixtures against it.

## API

- `signPayload(payload, secret, timestamp)`
- `verifySignature(payload, secret, header, now, tolerance = 300)`

## What it does not do

- Verify the raw bytes of the body, before any JSON parsing or re-serialising.
- This format is a common convention. Check what your provider actually signs, since schemes differ.
- Replay inside the tolerance window is still possible. Track event ids if that matters to you.

## Tests

The shared test cases live in `test/cases.json` and run with plain `node --test`. The same cases are used by the Python, Node and browser versions of this tool, so the three stay in step.

## Production use

Verification events like these come out of the identity step itself. FaceOnLive's SDKs run document recognition, liveness and face recognition on-premise, so you decide what gets sent and where.

[FaceOnLive](https://faceonlive.com) · [GitHub](https://github.com/FaceOnLive)

## License

MIT, see [LICENSE](LICENSE).
