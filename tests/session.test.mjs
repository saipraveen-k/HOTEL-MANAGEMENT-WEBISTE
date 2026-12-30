import { test } from "node:test";
import assert from "node:assert/strict";
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";
import { readSession } from "../src/lib/session.ts";

const project = "demo-stayease";
const google = await generateKeyPair("RS256");
const attacker = await generateKeyPair("RS256");
const keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(google.publicKey)), kid: "k", alg: "RS256" }] });

const token = (claims = {}, { key = google.privateKey, expires = "1h", aud = project } = {}) =>
  new SignJWT(claims)
    .setProtectedHeader({ alg: "RS256", kid: "k" })
    .setSubject("asha")
    .setAudience(aud)
    .setIssuer(`https://securetoken.google.com/${aud}`)
    .setExpirationTime(expires)
    .sign(key);

test("a genuine token is accepted, and only admins count as admins", async () => {
  assert.equal((await readSession(await token(), keys, project)).isAdmin, false);
  const admin = await readSession(await token({ role: "admin" }), keys, project);
  assert.deepEqual([admin.uid, admin.isAdmin], ["asha", true]);
});

test("made-up, forged, expired and other-project tokens are refused", async () => {
  for (const bad of [
    undefined,
    "admin",
    await token({ role: "admin" }, { key: attacker.privateKey }),
    await token({}, { expires: new Date(Date.now() - 60_000) }),
    await token({}, { aud: "another-project" })
  ]) {
    assert.equal(await readSession(bad, keys, project), null);
  }
});
