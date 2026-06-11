# Project Testing Documentation

## Rubric Requirements & Testing Strategy

### 1. Requirement: The website must contain a drop-down which lists four users.

**How I tested it:**

- Opened the website in the browser
- Verified the `<select id=”userSelect”>` element exists in `index.html`
- Confirmed the dropdown populated with 4 users: “Jane (1)”, “Fera (2)”, “Tayo (3)”, “Foran (4)”
- Verified each option renders with correct user name via browser inspection

---

### 2. Requirement: Selecting a user must display answers relevant to that user.

**How I tested it:**

- Selected each user from the dropdown in the browser
- Verified that different questions appear for different users with different answers
- Confirmed results change immediately upon selection
- Tested the 9 questions display:

---

### 3. Requirement: The code must handle different data if supplied, including edge cases.

**How I tested it:**

- Verified functions use generic counting logic (not hardcoded for current data)
- Confirmed functions handle empty arrays gracefully
- Used unit tests to verify core logic with real data

---

### 4. Requirement: User 4 has no data, so no questions apply. Show intelligible statement.

**How I tested it:**

- Selected “Foran (4)” from dropdown
- Verified message displays: **”This user didn’t listen to any songs.”**
- Confirmed no error messages or empty results appear
- Node.js test confirmed: `getListenEvents(“Foran (4)”)` returns empty array

---

### 5. Requirement: If a question doesn’t apply, completely hide it. No empty results allowed.

**How I tested it:**

- Selected each user and verified Friday Night Song questions hide when no Friday night listens exist
- Confirmed Every Day Songs hides if no songs appear on all days
- Tested by inspecting DOM to ensure hidden questions produce zero DOM elements

---

### 6. Requirement: If fewer than 3 genres exist, label must say “Top 2 Genres” not “Top 3 Genres”.

**How I tested it:**

- Verified label changes based on count:
  - 1 genre: “Top Genre”
  - 2 genres: “Top 2 Genres”
  - 3 genres: “Top Genres”

---

### 7. Requirement: Unit tests must be written for at least one non-trivial function.

**Tests written:** 2 comprehensive tests in `script.test.mjs`

#### Test 1: getLongestStreak

```javascript
test(“getLongestStreak correctly identifies longest consecutive song streak”)
```

- **What it tests:** Correct identification of longest consecutive song plays
- **How it works:**
  1. Gets real data for “Jane (1)” from `data.mjs`
  2. Manually computes expected longest streak using loop
  3. Verifies format includes artist, title, and length
  4. Confirms count accuracy
  5. Validates no incorrect songs are returned

- **Non-trivial aspects:**
  - Requires tracking state across iterations
  - Must handle tie-breaking (current streak vs max streak)
  - Validates temporal ordering of events

#### Test 2: getEverydaySongs

```javascript
test(“getEverydaySongs returns only songs that appear on every single day”)
```

- **What it tests:** Accurate identification of songs on ALL unique days
- **How it works:**
  1. Gets real data from `data.mjs`
  2. Calculates total unique days user listened
  3. For each song, counts which days it appears
  4. Manually identifies everyday songs (appears on ALL days)
  5. Verifies no false positives or false negatives
  6. Validates format (artist - title)

- **Non-trivial aspects:**
  - Complex multi-dimensional filtering (songs × days)
  - Set operations to track date uniqueness
  - Verification of both inclusion and exclusion

**Run tests:**

```bash
npm test
```

### 8. Requirement: Website must score 100 for accessibility in Lighthouse.

I opened Open DevTools (`F12`) and checked the Lighthouse tab
