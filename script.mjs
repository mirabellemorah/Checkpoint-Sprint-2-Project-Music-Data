// This is a placeholder file which shows how you can access functions defined in other files.
// It can be loaded into index.html.
// You can delete the contents of the file once you have understood how it works.
// Note that when running locally, in order to open a web page which uses modules, you must serve the directory over HTTP e.g. with https://www.npmjs.com/package/http-server
// You can't open the index.html file using a file:// URL.

import { countUsers } from "./common.mjs";
import { getUserIDs, getSong, getListenEvents } from "./data.mjs";

// window.onload = function () {
//   document.querySelector("body").innerText = `There are ${countUsers()} users`;
// };

function dropDown() {
  const userSelect = document.getElementById("userSelect");

  userSelect.innerHTML = "<option value=''> No user selected yet </option>";

  for (const user of getUserIDs()) {
    const option = document.createElement("option");
    option.value = user;
    option.textContent = user;
    userSelect.appendChild(option);
  }
}

function populateTable() {
  const songTableBody = document.querySelector("#songTable tbody");

  const userIds = getUserIDs();

  for (const userId of userIds) {
    const listenEvents = getListenEvents(userId);

    for (const event of listenEvents) {
      const song = getSong(event.songID);

      if (song) {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${song.artist}</td>
          <td>${song.title}</td>
          <td>${song.duration_seconds}</td>
          <td>${song.genre}</td>
        `;

        songTableBody.appendChild(row);
      }
    }
  }
}

window.onload = function () {
  dropDown();
  populateTable();
};
