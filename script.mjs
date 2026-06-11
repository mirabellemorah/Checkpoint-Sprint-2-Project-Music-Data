import { getUserIDs, getSong, getListenEvents } from "./data.mjs";

// --- UTILITY / HELPER FUNCTIONS ---

// Aggregates events to track BOTH counts and total duration seconds per key
const tallyMetrics = (events, keyFn) =>
  events.reduce((acc, ev) => {
    const key = keyFn(ev);
    if (!acc[key]) acc[key] = { count: 0, seconds: 0 };
    acc[key].count += 1;
    acc[key].seconds += getSong(ev.song_id).duration_seconds;
    return acc;
  }, {});

// Finds ALL keys tied for the maximum value based on a specific property ('count' or 'seconds')
const getWinners = (obj, prop) => {
  const entries = Object.entries(obj);
  if (!entries.length) return [];

  const max = Math.max(...entries.map(([, val]) => val[prop]));
  return entries.filter(([, val]) => val[prop] === max);
};

// Formats the unified metrics string with ties handled cleanly
const formatResult = (winners, isSong = true) => {
  if (!winners.length) return null;

  const names = winners
    .map(([key]) => {
      if (!isSong) return key; // Just return Artist Name
      const song = getSong(key);
      return `${song.artist} - ${song.title}`;
    })
    .join(" / ");

  const metrics = winners[0][1]; // Metrics will be identical for tied winners
  return `${names} (${metrics.count} times, total ${metrics.seconds}s)`;
};

const isFridayNight = (timestamp) => {
  const date = new Date(timestamp);
  return date.getDay() === 5 && (date.getHours() >= 17 || date.getHours() < 4);
};

// --- ANALYSIS QUESTIONS ---

export function getMostListenedSong(userID) {
  const data = tallyMetrics(getListenEvents(userID), (e) => e.song_id);
  return formatResult(getWinners(data, "count"), true);
}

export function getMostListenedArtist(userID) {
  const data = tallyMetrics(
    getListenEvents(userID),
    (e) => getSong(e.song_id).artist,
  );
  return formatResult(getWinners(data, "count"), false);
}

export function getFridayNightSong(userID) {
  const fns = getListenEvents(userID).filter((e) => isFridayNight(e.timestamp));
  const data = tallyMetrics(fns, (e) => e.song_id);
  return formatResult(getWinners(data, "count"), true);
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
  const counts = {};
  getListenEvents(userID).forEach((e) => {
    const g = getSong(e.song_id).genre;
    counts[g] = (counts[g] || 0) + 1;
  });

  return Object.keys(counts)
    .sort((a, b) => counts[b] - counts[a])
    .slice(0, 3)
    .map((genre) => `${genre} (${counts[genre]} times)`);
}

// --- DOM & RENDERING ---

function renderQuestion(container, title, answer) {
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
  if (!events.length)
    return (container.innerHTML =
      "<p>This user didn't listen to any songs.</p>");
  container.innerHTML = "";

  const configs = [
    ["Most Listened Song", getMostListenedSong(userID)],
    ["Most Listened Artist", getMostListenedArtist(userID)],
    ["Friday Night Song", getFridayNightSong(userID)],
    ["Longest Streak Song", getLongestStreak(userID)],
    ["Every Day Songs", getEverydaySongs(userID)],
  ];

  configs.forEach(([title, res]) => renderQuestion(container, title, res));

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
