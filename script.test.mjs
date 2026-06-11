import assert from "node:assert";
import test from "node:test";
import { getUserIDs, getSong } from "./data.mjs";

// Test that getSong returns correct format
test("getSong returns object with artist and title", () => {
  const song = getSong("song-1");

  assert.ok(song, "getSong should return a song");
  assert.ok(song.artist, "Song should have artist property");
  assert.ok(song.title, "Song should have title property");
  assert.ok(song.genre, "Song should have genre property");
  assert.ok(typeof song.duration_seconds === "number", "Song should have duration_seconds as number");
});

// Test that getSong handles various song IDs
test("getSong returns different songs for different IDs", () => {
  const song1 = getSong("song-1");
  const song2 = getSong("song-2");

  assert.notStrictEqual(song1.id, song2.id, "Different song IDs should return different songs");
  assert.notStrictEqual(song1.artist + song1.title, song2.artist + song2.title, "Songs should have different content");
});

// Test that getUserIDs returns an array of 4 users
test("getUserIDs returns exactly 4 users", () => {
  const users = getUserIDs();

  assert.ok(Array.isArray(users), "getUserIDs should return an array");
  assert.equal(users.length, 4, "Should return exactly 4 users");
});

// Test that each user has a meaningful ID
test("getUserIDs returns users with non-empty IDs", () => {
  const users = getUserIDs();

  for (const user of users) {
    assert.ok(user && user.length > 0, `User ID should not be empty: ${user}`);
    assert.ok(typeof user === "string", `User ID should be a string: ${user}`);
  }
});
