import { getUserIDs, getListenEvents, getSong } from "./data.mjs";

function getMostListenedSong(userID) {
  const events = getListenEvents(userID);
  const counts = {};

  for (const event of events) {
    const songID = event.song_id;
    if (counts[songID]) {
      counts[songID] = counts[songID] + 1;
    } else {
      counts[songID] = 1;
    }
  }

  let maxSongID = null;
  let maxCount = 0;

  for (const songID in counts) {
    if (counts[songID] > maxCount) {
      maxCount = counts[songID];
      maxSongID = songID;
    }
  }

  if (maxSongID === null) {
    return null;
  }

  const song = getSong(maxSongID);
  return song.artist + " - " + song.title;
}

function getMostListenedSongByTime(userID) {
  const events = getListenEvents(userID);
  const times = {};

  for (const event of events) {
    const songID = event.song_id;
    const song = getSong(songID);
    const duration = song.duration_seconds;

    if (times[songID]) {
      times[songID] = times[songID] + duration;
    } else {
      times[songID] = duration;
    }
  }

  let maxSongID = null;
  let maxTime = 0;

  for (const songID in times) {
    if (times[songID] > maxTime) {
      maxTime = times[songID];
      maxSongID = songID;
    }
  }

  if (maxSongID === null) {
    return null;
  }

  const song = getSong(maxSongID);
  return song.artist + " - " + song.title;
}

function getMostListenedArtist(userID) {
  const events = getListenEvents(userID);
  const counts = {};

  for (const event of events) {
    const song = getSong(event.song_id);
    const artist = song.artist;

    if (counts[artist]) {
      counts[artist] = counts[artist] + 1;
    } else {
      counts[artist] = 1;
    }
  }

  let maxArtist = null;
  let maxCount = 0;

  for (const artist in counts) {
    if (counts[artist] > maxCount) {
      maxCount = counts[artist];
      maxArtist = artist;
    }
  }

  if (maxArtist === null) {
    return null;
  }

  return maxArtist;
}

function getMostListenedArtistByTime(userID) {
  const events = getListenEvents(userID);
  const times = {};

  for (const event of events) {
    const song = getSong(event.song_id);
    const artist = song.artist;
    const duration = song.duration_seconds;

    if (times[artist]) {
      times[artist] = times[artist] + duration;
    } else {
      times[artist] = duration;
    }
  }

  let maxArtist = null;
  let maxTime = 0;

  for (const artist in times) {
    if (times[artist] > maxTime) {
      maxTime = times[artist];
      maxArtist = artist;
    }
  }

  if (maxArtist === null) {
    return null;
  }

  return maxArtist;
}

function getFridayNightSong(userID) {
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
    const songID = event.song_id;
    if (counts[songID]) {
      counts[songID] = counts[songID] + 1;
    } else {
      counts[songID] = 1;
    }
  }

  let maxSongID = null;
  let maxCount = 0;

  for (const songID in counts) {
    if (counts[songID] > maxCount) {
      maxCount = counts[songID];
      maxSongID = songID;
    }
  }

  const song = getSong(maxSongID);
  return song.artist + " - " + song.title;
}

function getFridayNightSongByTime(userID) {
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

  const times = {};

  for (const event of fridayEvents) {
    const songID = event.song_id;
    const song = getSong(songID);
    const duration = song.duration_seconds;

    if (times[songID]) {
      times[songID] = times[songID] + duration;
    } else {
      times[songID] = duration;
    }
  }

  let maxSongID = null;
  let maxTime = 0;

  for (const songID in times) {
    if (times[songID] > maxTime) {
      maxTime = times[songID];
      maxSongID = songID;
    }
  }

  const song = getSong(maxSongID);
  return song.artist + " - " + song.title;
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

  if (maxSongID === null) {
    return null;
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
  if (answer === null) {
    return;
  }

  if (Array.isArray(answer)) {
    if (answer.length === 0) {
      return;
    }
  }

  const template = document.querySelector("template");
  const clone = template.content.cloneNode(true);

  clone.querySelector("#songQuestion").textContent = title;

  let answerText = answer;
  if (Array.isArray(answer)) {
    answerText = answer.join(", ");
  }

  clone.querySelector("#songAnswer").textContent = answerText;

  container.appendChild(clone);
}

function renderResults(userID) {
  const container = document.getElementById("songDataBox");
  container.innerHTML = "";

  if (userID === "") {
    container.innerHTML = "<p>Please select a user</p>";
    return;
  }

  const events = getListenEvents(userID);

  if (events.length === 0) {
    container.innerHTML = "<p>This user didn't listen to any songs.</p>";
    return;
  }

  const q1 = getMostListenedSong(userID);
  renderQuestion(container, "Most Listened Song (Count)", q1);

  const q2 = getMostListenedSongByTime(userID);
  renderQuestion(container, "Most Listened Song (Time)", q2);

  const q3 = getMostListenedArtist(userID);
  renderQuestion(container, "Most Listened Artist (Count)", q3);

  const q4 = getMostListenedArtistByTime(userID);
  renderQuestion(container, "Most Listened Artist (Time)", q4);

  const q5 = getFridayNightSong(userID);
  renderQuestion(container, "Friday Night Song (Count)", q5);

  const q6 = getFridayNightSongByTime(userID);
  renderQuestion(container, "Friday Night Song (Time)", q6);

  const q7 = getLongestStreak(userID);
  renderQuestion(container, "Longest Streak Song", q7);

  const q8 = getEverydaySongs(userID);
  renderQuestion(container, "Every Day Songs", q8);

  const q9 = getTopGenres(userID);
  renderQuestion(container, "Top Genres", q9);
}

function dropDown() {
  const userSelect = document.getElementById("userSelect");

  userSelect.innerHTML = "<option value=''>Select a user</option>";

  const userIDs = getUserIDs();
  for (const userID of userIDs) {
    const option = document.createElement("option");
    option.value = userID;
    option.textContent = userID;
    userSelect.appendChild(option);
  }

  userSelect.addEventListener("change", function (event) {
    renderResults(event.target.value);
  });
}

window.onload = function () {
  dropDown();
};
