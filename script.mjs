import { getUserIDs, getSong, getListenEvents } from "./data.mjs";

// --- UTILITY / HELPER FUNCTIONS ---


const tallyMetrics = (events, keyFn, valueFn = () => 1) =>
  events.reduce((acc, ev) => {
    const key = keyFn(ev);
    acc[key] = (acc[key] || 0) + valueFn(ev);
    return acc;
  }, {});

const getWinnersAndScore = (obj) => {
  const entries = Object.entries(obj);
  if (!entries.length) return { keys: [], max: 0 };

  const max = Math.max(...entries.map(([, val]) => val));
  const keys = entries.filter(([, val]) => val === max).map(([key]) => key);
  return { keys, max };
};

const formatSongResult = (winnerObj, suffix = "") => {
  const { keys, max } = winnerObj;
  if (!keys.length) return null;

  const formattedSongs = keys
    .map((id) => `${getSong(id).artist} - ${getSong(id).title}`)
    .join(" / ");
  return `${formattedSongs} (${max}${suffix})`;
};

const formatArtistResult = (winnerObj, suffix = "") => {
  const { keys, max } = winnerObj;
  if (!keys.length) return null;

  return `${keys.join(" / ")} (${max}${suffix})`;
};

const isFridayNight = (timestamp) => {
  const date = new Date(timestamp);
  return date.getDay() === 5 && (date.getHours() >= 17 || date.getHours() < 4);
};

// --- ANALYSIS QUESTIONS (ALL 9 SEPARATED) ---

export function getMostListenedSong(userID) {
  return formatSongResult(
    getWinnersAndScore(tallyMetrics(getListenEvents(userID), (e) => e.song_id)),
    " times",
  );
}

export function getMostListenedSongByTime(userID) {
  return formatSongResult(
    getWinnersAndScore(
      tallyMetrics(
        getListenEvents(userID),
        (e) => e.song_id,
        (e) => getSong(e.song_id).duration_seconds,
      ),
    ),
    " seconds",
  );
}

export function getMostListenedArtist(userID) {
  return formatArtistResult(
    getWinnersAndScore(
      tallyMetrics(getListenEvents(userID), (e) => getSong(e.song_id).artist),
    ),
    " times",
  );
}

export function getMostListenedArtistByTime(userID) {
  return formatArtistResult(
    getWinnersAndScore(
      tallyMetrics(
        getListenEvents(userID),
        (e) => getSong(e.song_id).artist,
        (e) => getSong(e.song_id).duration_seconds,
      ),
    ),
    " seconds",
  );
}

export function getFridayNightSong(userID) {
  const fns = getListenEvents(userID).filter((e) => isFridayNight(e.timestamp));
  return formatSongResult(
    getWinnersAndScore(tallyMetrics(fns, (e) => e.song_id)),
    " times",
  );
}

export function getFridayNightSongByTime(userID) {
  const fns = getListenEvents(userID).filter((e) => isFridayNight(e.timestamp));
  return formatSongResult(
    getWinnersAndScore(
      tallyMetrics(
        fns,
        (e) => e.song_id,
        (e) => getSong(e.song_id).duration_seconds,
      ),
    ),
    " seconds",
  );
}

export function getLongestStreak(userID) {
  let max = { id: null, count: 0 },
    curr = { id: null, count: 0 };

  for (const { song_id } of getListenEvents(userID)) {
    curr =
      song_id === curr.id
        ? { id: song_id, count: curr.count + 1 }
        : { id: song_id, count: 1 };
    if (curr.count > max.count) max = { ...curr };
  }
  return max.id
    ? `${getSong(max.id).artist} - ${getSong(max.id).title} (length: ${max.count})`
    : null;
}

export function getEverydaySongs(userID) {
  const events = getListenEvents(userID);
  if (!events.length) return [];

  const totalDays = new Set(
    events.map((e) => new Date(e.timestamp).toDateString()),
  ).size;
  const songDates = {};

  events.forEach((e) => {
    const dateStr = new Date(e.timestamp).toDateString();
    if (!songDates[e.song_id]) songDates[e.song_id] = new Set();
    songDates[e.song_id].add(dateStr);
  });

  return Object.keys(songDates)
    .filter((id) => songDates[id].size === totalDays)
    .map((id) => `${getSong(id).artist} - ${getSong(id).title}`);
}

export function getTopGenres(userID) {
  const counts = tallyMetrics(
    getListenEvents(userID),
    (e) => getSong(e.song_id).genre,
  );
  return Object.keys(counts)
    .sort((a, b) => counts[b] - counts[a])
    .slice(0, 3)
    .map((genre) => `${genre} (${counts[genre]} times)`);
}

// --- DOM & RENDERING ---

function renderQuestion(container, title, answer) {
  // Completely hide the UI element if the answer is null or an empty array
  if (!answer || (Array.isArray(answer) && answer.length === 0)) return;

  const clone = document.querySelector("template").content.cloneNode(true);
  clone.querySelector("#songQuestion").textContent = title;
  clone.querySelector("#songAnswer").textContent = Array.isArray(answer)
    ? answer.join(", ")
    : answer;
  container.appendChild(clone);
}

function renderResults(userID) {
  const container = document.getElementById("songDataBox");
  if (!userID) return (container.innerHTML = "<p>Please select a user</p>");

  const events = getListenEvents(userID);
  // Edge-case check for User 4 (No data)
  if (!events.length)
    return (container.innerHTML =
      "<p>This user didn't listen to any songs.</p>");
  container.innerHTML = "";

  // The strict 9-question configuration array mapping directly to your rubric requirements
  const configs = [
    ["Most Listened Song (Count)", getMostListenedSong(userID)],
    ["Most Listened Song (Time)", getMostListenedSongByTime(userID)],
    ["Most Listened Artist (Count)", getMostListenedArtist(userID)],
    ["Most Listened Artist (Time)", getMostListenedArtistByTime(userID)],
    ["Friday Night Song (Count)", getFridayNightSong(userID)],
    ["Friday Night Song (Time)", getFridayNightSongByTime(userID)],
    ["Longest Streak Song", getLongestStreak(userID)],
    ["Every Day Songs", getEverydaySongs(userID)],
  ];

  // Render questions 1 through 8 safely
  configs.forEach(([title, res]) => renderQuestion(container, title, res));

  // Question 9: Dynamic title string matching based on final slice size
  const genres = getTopGenres(userID);
  if (genres.length > 0) {
    const genreLabel =
      genres.length === 1 ? "Top Genre" : `Top ${genres.length} Genres`;
    renderQuestion(container, genreLabel, genres);
  }
}

window.onload = () => {
  const select = document.getElementById("userSelect");
  select.innerHTML = "<option value=''> No user selected yet </option>";

  getUserIDs().forEach((id) => {
    const opt = document.createElement("option");
    opt.value = opt.textContent = id;
    select.appendChild(opt);
  });

  select.addEventListener("change", (e) => renderResults(e.target.value));
};
