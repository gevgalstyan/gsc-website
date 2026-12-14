import test from "node:test";
import assert from "node:assert/strict";
import { isSiteMedia } from "../../src/lib/site-media.ts";

test("media is scoped to local assets and this project's public bucket", () => {
  const backend = "https://project.example.invalid";
  const path = "/storage/v1/object/public/site-media/logo.jpg";
  assert.ok(isSiteMedia("/gsc-logo.jpg", backend));
  assert.ok(isSiteMedia(backend + path, backend));
  for (const url of ["//other.invalid/image", "/\\other.invalid/image", "https://old.invalid" + path,
    backend + "/storage/v1/object/public/profile-avatars/photo.jpg", backend + path + "/../../private/image",
    "https://project.example.invalid.other.invalid" + path]) {
    assert.equal(isSiteMedia(url, backend), false);
  }
});
