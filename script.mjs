import { countUsers } from "./common.mjs";
import { getUserIDs, getSong, getListenEvents } from "./data.mjs";

function getMostCommon(userID, type) {
  const events = getListenEvents(userID);
  const counts = {};

  for (const event of events) {
    let key;

    if (type === "song") {
      const song = getSong(event.song_id);
      key = song.artist + " - " + song.title;
    } else if (type === "artist") {
      const song = getSong(event.song_id);
      key = song.artist;
    }

    if (counts[key]) {
      counts[key] = counts[key] + 1;
    } else {
      counts[key] = 1;
    }
  }

  let maxKey = null;
  let maxCount = 0;

  for (const key in counts) {
    if (counts[key] > maxCount) {
      maxCount = counts[key];
      maxKey = key;
    }
  }

  return maxKey;
}

function getMostCommonByTime(userID, type) {
  const events = getListenEvents(userID);
  const times = {};

  for (const event of events) {
    let key;
    const song = getSong(event.song_id);

    if (type === "song") {
      key = song.artist + " - " + song.title;
    } else if (type === "artist") {
      key = song.artist;
    }

    if (times[key]) {
      times[key] = times[key] + song.duration_seconds;
    } else {
      times[key] = song.duration_seconds;
    }
  }

  let maxKey = null;
  let maxTime = 0;

  for (const key in times) {
    if (times[key] > maxTime) {
      maxTime = times[key];
      maxKey = key;
    }
  }

  return maxKey;
}

function getFridayNightSong(userID, byTime) {
  const events = getListenEvents(userID);
  const fridayEvents = [];

  for (const event of events) {
    const date = new Date(event.timestamp);
    const dayOfWeek = date.getDay();
    const hour = date.getHours();

    if (dayOfWeek === 5) {
      if (hour >= 17 || hour < 4) {
        fridayEvents.push(event);
      }
    }
  }

  if (fridayEvents.length === 0) {
    return null;
  }

  const counts = {};

  for (const event of fridayEvents) {
    const song = getSong(event.song_id);
    const key = song.artist + " - " + song.title;

    if (byTime) {
      if (counts[key]) {
        counts[key] = counts[key] + song.duration_seconds;
      } else {
        counts[key] = song.duration_seconds;
      }
    } else {
      if (counts[key]) {
        counts[key] = counts[key] + 1;
      } else {
        counts[key] = 1;
      }
    }
  }

  let maxKey = null;
  let maxCount = 0;

  for (const key in counts) {
    if (counts[key] > maxCount) {
      maxCount = counts[key];
      maxKey = key;
    }
  }

  return maxKey;
}

function getLongestStreak(userID) {
  const events = getListenEvents(userID);

  if (events.length === 0) {
    return null;
  }

  let maxSongID = null;
  let maxCount = 0;
  let currentSongID = null;
  let currentCount = 0;

  for (const event of events) {
    if (event.song_id === currentSongID) {
      currentCount = currentCount + 1;
    } else {
      if (currentCount > maxCount) {
        maxCount = currentCount;
        maxSongID = currentSongID;
      }
      currentSongID = event.song_id;
      currentCount = 1;
    }
  }

  if (currentCount > maxCount) {
    maxCount = currentCount;
    maxSongID = currentSongID;
  }

  const song = getSong(maxSongID);
  return song.artist + " - " + song.title + " (length: " + maxCount + ")";
}

function getEverydaySongs(userID) {
  const events = getListenEvents(userID);

  if (events.length === 0) {
    return [];
  }

  const datesWithListens = new Set();
  for (const event of events) {
    const date = new Date(event.timestamp);
    const dateString = date.toDateString();
    datesWithListens.add(dateString);
  }

  const songDates = {};
  for (const event of events) {
    const date = new Date(event.timestamp);
    const dateString = date.toDateString();
    const songID = event.song_id;

    if (songDates[songID]) {
      songDates[songID].add(dateString);
    } else {
      songDates[songID] = new Set();
      songDates[songID].add(dateString);
    }
  }

  const everydaySongs = [];
  for (const songID in songDates) {
    if (songDates[songID].size === datesWithListens.size) {
      const song = getSong(songID);
      const songName = song.artist + " - " + song.title;
      everydaySongs.push(songName);
    }
  }

  return everydaySongs;
}

function getTopGenres(userID) {
  const events = getListenEvents(userID);
  const genreCounts = {};

  for (const event of events) {
    const song = getSong(event.song_id);
    const genre = song.genre;

    if (genreCounts[genre]) {
      genreCounts[genre] = genreCounts[genre] + 1;
    } else {
      genreCounts[genre] = 1;
    }
  }

  const genreArray = [];
  for (const genre in genreCounts) {
    genreArray.push({
      genre: genre,
      count: genreCounts[genre],
    });
  }

  for (let i = 0; i < genreArray.length; i++) {
    for (let j = i + 1; j < genreArray.length; j++) {
      if (genreArray[j].count > genreArray[i].count) {
        const temp = genreArray[i];
        genreArray[i] = genreArray[j];
        genreArray[j] = temp;
      }
    }
  }

  const topThree = [];
  for (let i = 0; i < 3; i++) {
    if (i < genreArray.length) {
      topThree.push(genreArray[i].genre);
    }
  }

  return topThree;
}

function renderQuestion(container, title, answer) {
  const template = document.querySelector("template");
  const clone = template.content.cloneNode(true);

  clone.querySelector("#songQuestion").textContent = title;
  clone.querySelector("#songAnswer").textContent = answer;

  container.appendChild(clone);
}

function renderResults(userID) {
  const container = document.getElementById("songDataBox");
  container.innerHTML = "";

  if (userID === "") {
    container.innerHTML = "<p>Please select a user</p>";
    return;
  }

  const q1 = getMostCommon(userID, "song");
  if (q1 !== null) {
    renderQuestion(container, "Most Listened Song (Count)", q1);
  }

  const q2 = getMostCommonByTime(userID, "song");
  if (q2 !== null) {
    renderQuestion(container, "Most Listened Song (Time)", q2);
  }

  const q3 = getMostCommon(userID, "artist");
  if (q3 !== null) {
    renderQuestion(container, "Most Listened Artist (Count)", q3);
  }

  const q4 = getMostCommonByTime(userID, "artist");
  if (q4 !== null) {
    renderQuestion(container, "Most Listened Artist (Time)", q4);
  }

  const q5 = getFridayNightSong(userID, false);
  if (q5 !== null) {
    renderQuestion(container, "Friday Night Song (Count)", q5);
  }

  const q6 = getFridayNightSong(userID, true);
  if (q6 !== null) {
    renderQuestion(container, "Friday Night Song (Time)", q6);
  }

  const q7 = getLongestStreak(userID);
  if (q7 !== null) {
    renderQuestion(container, "Longest Streak Song", q7);
  }

  const q8 = getEverydaySongs(userID);
  if (q8.length > 0) {
    const q8String = q8.join(", ");
    renderQuestion(container, "Every Day Songs", q8String);
  }

  const q9 = getTopGenres(userID);
  if (q9.length > 0) {
    const q9String = q9.join(", ");
    renderQuestion(container, "Top Genres", q9String);
  }
}

function dropDown() {
  const userSelect = document.getElementById("userSelect");

  userSelect.innerHTML = "<option value=''> No user selected yet </option>";

  for (const user of getUserIDs()) {
    const option = document.createElement("option");
    option.value = user;
    option.textContent = user;
    userSelect.appendChild(option);
  }

  userSelect.addEventListener("change", (e) => {
    renderResults(e.target.value);
  });
}

window.onload = function () {
  dropDown();
};
