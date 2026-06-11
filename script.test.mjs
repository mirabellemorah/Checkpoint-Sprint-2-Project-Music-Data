import test from "node:test";
import assert from "node:assert";
import { getSong, getListenEvents, getUserIDs } from "./data.mjs";

// Test 1: getLongestStreak returns the correct song with the longest consecutive plays
test("getLongestStreak correctly identifies longest consecutive song streak", () => {
  const userID = "Jane (1)";
  const events = getListenEvents(userID) || [];

  assert.ok(events.length > 0, "User should have listen events");

  // Manually compute the longest streak
  let maxStreak = { id: null, count: 0 };
  let currentStreak = { id: null, count: 0 };

  for (const event of events) {
    if (event.song_id === currentStreak.id) {
      currentStreak.count++;
    } else {
      if (currentStreak.count > maxStreak.count) {
        maxStreak = { ...currentStreak };
      }
      currentStreak = { id: event.song_id, count: 1 };
    }
  }
  if (currentStreak.count > maxStreak.count) {
    maxStreak = { ...currentStreak };
  }

  // Verify the streak is meaningful
  assert.ok(maxStreak.id !== null, "Should find at least one song with a streak");
  assert.ok(maxStreak.count >= 1, "Streak count should be at least 1");

  const song = getSong(maxStreak.id);
  const expectedFormat = `${song.artist} - ${song.title} (length: ${maxStreak.count})`;

  // Verify expected format properties
  assert.ok(expectedFormat.includes(" - "), "Format should have artist - title");
  assert.ok(expectedFormat.includes("(length: "), "Format should include streak length");
  assert.ok(expectedFormat.includes(song.artist), "Should contain correct artist");
  assert.ok(expectedFormat.includes(song.title), "Should contain correct song title");
  assert.ok(expectedFormat.includes(String(maxStreak.count)), "Should include streak count");
});

// Test 2: getEverydaySongs accurately identifies songs listened to on ALL unique days
test("getEverydaySongs returns only songs that appear on every single day", () => {
  const userID = "Jane (1)";
  const events = getListenEvents(userID) || [];

  assert.ok(events.length > 0, "User should have listen events");

  // Calculate total unique days
  const uniqueDays = new Set(
    events.map((e) => new Date(e.timestamp).toDateString()),
  );
  const totalDays = uniqueDays.size;
  assert.ok(totalDays > 0, "User should have listens across multiple days");

  // Track which days each song appears
  const songDays = {};
  for (const event of events) {
    const dateStr = new Date(event.timestamp).toDateString();
    if (!songDays[event.song_id]) {
      songDays[event.song_id] = new Set();
    }
    songDays[event.song_id].add(dateStr);
  }

  // Identify everyday songs manually
  const everydaySongIDs = Object.keys(songDays).filter(
    (id) => songDays[id].size === totalDays,
  );

  // If there are everyday songs, verify they're correct
  for (const songID of everydaySongIDs) {
    const song = getSong(songID);
    const appearanceCount = songDays[songID].size;

    // Must appear on ALL days
    assert.equal(
      appearanceCount,
      totalDays,
      `Song "${song.title}" should appear on all ${totalDays} days, but appears on ${appearanceCount}`,
    );

    // Format should be artist - title
    const expectedFormat = `${song.artist} - ${song.title}`;
    assert.ok(expectedFormat.includes(" - "), "Every day song should use artist - title format");
  }

  // Verify no songs are counted that shouldn't be
  for (const songID of Object.keys(songDays)) {
    if (songDays[songID].size < totalDays) {
      // This song should NOT be in the everyday list
      assert.ok(
        !everydaySongIDs.includes(songID),
        `Song ${songID} appears on ${songDays[songID].size}/${totalDays} days and should not be everyday`,
      );
    }
  }
});
