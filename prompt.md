Task 2
Prompt 1
Task Description - Bus ticket fare is incorrect between source and destination. The
utility should calculate the fare based on the selected source and destination stops,
but the current implementation produces the wrong result for some routes or fails
when the stop order is reversed. The repository should allow users to clone the
project, run sample inputs, reproduce the incorrect fare, and fix the route-based
calculation logic. .
Summary - Usability
The program should be easy to test with a simple command-line interface or small
web form. Users should be able to enter source and destination stops and
immediately see the fare, along with clear error messages for invalid input or
same-source-and-destination cases. A readable route map or stop list makes it
easier to verify the fare logic and debug mistakes.
Input and output
Input: source stop, destination stop, and optionally route or distance data.
Output: computed fare in INR, or an error like INVALID INPUT or INVALID OUTPUT
when the stops are invalid or identical.
Example bug scenario
For example, if the route is circular and the fare should be calculated by traversing
stops in order, the program may incorrectly skip wrap-around logic or calculate the
wrong total when source comes after destination in the list. Another common bug is
using the wrong stop indexes or not normalizing case before lookup.                          this is my task i want to complete it please help me to complete it , their is no repo given


implementation plan:
# Implementation Plan - Bus Ticket Fare Calculator (Bug Reproduction & Fix)

This plan outlines the design and implementation of a bus ticket fare calculation utility. It is designed to show a circular route, allow users to input source and destination stops, reproduce the incorrect fare logic (handling wrap-arounds, case normalization, and index errors), and provide the fixed calculation logic.

The utility will include:
1. **Core Logic (`src/fareCalculator.js`)**: Contains both the buggy and fixed calculation implementations to demonstrate the bug reproduction and its resolution.
2. **CLI Utility (`src/cli.js`)**: A CLI tool that allows users to run fare calculations from the terminal.
3. **Web Interface (`src/server.js`, `public/`)**: A rich, premium visual dashboard containing:
   - A circular route map visualization.
   - Interactive source/destination fare calculator with side-by-side comparisons of the buggy vs. fixed logic.
   - A live test runner dashboard displaying test cases, their expected vs. actual outputs, and pass/fail statuses for both implementations.
4. **Automated Tests (`test/fareCalculator.test.js`)**: Unit tests using Node's native test runner to verify the fix.
5. **Documentation (`README.md`)**: Instructions for cloning, running sample inputs, reproducing the bug, and running tests.

---

## User Review Required

> [!IMPORTANT]
> **Circular Route Definition**: We will define a 6-stop circular route with varying segment distances:
> - **Alipore** to **Ballygunge**: 4 km
> - **Ballygunge** to **Chowringhee**: 6 km
> - **Chowringhee** to **Dharmatala**: 3 km
> - **Dharmatala** to **Esplanade**: 2 km
> - **Esplanade** to **Flury's**: 5 km
> - **Flury's** to **Alipore**: 8 km (circular wrap-around segment)
>
> **Fare Formula**:
> - Base fare: ₹10 (covers up to 3 km)
> - Distance fare: ₹3 per km for every km beyond 3 km.
>
> We will expose both the `buggyCalculateFare` and `fixedCalculateFare` functions in the codebase. This allows the user to see the exact bugs (no case normalization, simple subtraction instead of circular traversal, failures when destination is before source in index order) and compare them with the corrected logic.

---

## Proposed Changes

### Configuration & Package

#### [NEW] [package.json](file:///c:/Users/Om%20Sangole/OneDrive/Desktop/Entrata%20task%202/package.json)
- Define standard npm package fields.
- Add dependencies: `express` (web server).
- Define start scripts:
  - `npm start`: Starts the web server.
  - `npm run test`: Runs the automated test suite.

---

### Core Business Logic

#### [NEW] [fareCalculator.js](file:///c:/Users/Om%20Sangole/OneDrive/Desktop/Entrata%20task%202/src/fareCalculator.js)
- Define the list of stops and segment distances.
- Implement `buggyCalculateFare(source, destination)`:
  - Lacks case normalization (e.g., throws error for lowercase inputs).
  - Uses index subtraction `Math.abs(destIndex - sourceIndex)` and assumes distance is linear, which fails for circular wrap-around traversal.
  - Does not handle same source/destination gracefully or returns 0 instead of throwing an error.
- Implement `fixedCalculateFare(source, destination)`:
  - Normalizes case before lookup (trimmed and case-insensitive matching).
  - Throws `INVALID INPUT` if stops are identical or do not exist in the route.
  - Correctly traverses the stops in circular order:
    - If `sourceIndex < destIndex`, sums segment distances between them.
    - If `sourceIndex > destIndex`, sums from `sourceIndex` to end, plus the wrap-around segment, plus from start to `destIndex`.
  - Calculates the fare: Base fare ₹10 + ₹3 per km beyond 3 km.

---

### Command Line Interface

#### [NEW] [cli.js](file:///c:/Users/Om%20Sangole/OneDrive/Desktop/Entrata%20task%202/src/cli.js)
- Parse command line arguments `--source`, `--destination`, and optional `--mode` (`buggy` or `fixed`, default `fixed`).
- Print the result in INR or print errors like `INVALID INPUT` to console.
- Include a `--help` option and print the route map.

---

### Interactive Web Dashboard

#### [NEW] [server.js](file:///c:/Users/Om%20Sangole/OneDrive/Desktop/Entrata%20task%202/src/server.js)
- Simple Express server that serves static files from `public/` and exposes a `/api/calculate` endpoint.
- Endpoint takes `source`, `destination`, and `mode` query parameters, calculates fare, and returns JSON.

#### [NEW] [index.html](file:///c:/Users/Om%20Sangole/OneDrive/Desktop/Entrata%20task%202/public/index.html)
- Modern layout with sidebar for inputs and main panel for visual representations.
- Includes route visualization container, side-by-side buggy/fixed fare comparison cards, and an interactive test runner.
- Loads external fonts (e.g. Inter/Outfit) and icons.

#### [NEW] [styles.css](file:///c:/Users/Om%20Sangole/OneDrive/Desktop/Entrata%20task%202/public/styles.css)
- Premium dark mode aesthetic with glassmorphism (glassy blurs, gradient borders, subtle glowing drop shadows).
- CSS Grid/Flexbox layout for clean responsiveness.
- Keyframe animations for transitions, path highlights, and button hover micro-interactions.

#### [NEW] [app.js](file:///c:/Users/Om%20Sangole/OneDrive/Desktop/Entrata%20task%202/public/app.js)
- Handle forms, fetch results from API, and render live route visualizers.
- Render the stops in a circle, drawing SVG connections. Highlight segments active during travel.
- Pre-load and run a set of interactive test cases, showing green checkmarks for pass and red crosses for fail, allowing users to verify both implementations instantly.

---

### Tests & Documentation

#### [NEW] [fareCalculator.test.js](file:///c:/Users/Om%20Sangole/OneDrive/Desktop/Entrata%20task%202/test/fareCalculator.test.js)
- Automated unit tests covering:
  - Case normalization test.
  - Same source and destination error validation (`INVALID INPUT`).
  - Standard forward route calculation.
  - Wrap-around route calculation.
  - Invalid stop names validation.
- Assert that the buggy code fails on wrap-around/case checks, and the fixed code passes all.

#### [NEW] [README.md](file:///c:/Users/Om%20Sangole/OneDrive/Desktop/Entrata%20task%202/README.md)
- Explains the bus route, stop sequence, distances, and fare formula.
- Documents the bugs in detail.
- Provides instructions to install, run the web application, run the CLI, and run tests.

---

## Verification Plan

### Automated Tests
- Run `node --test test/fareCalculator.test.js` (native Node.js test runner, requiring no external test frameworks for simplicity).

### Manual Verification
- Start the server using `npm start` and view in a browser.
- Verify:
  - Inputting mixed case stops (e.g. `alipore` to `ballygunge`) fails in Buggy mode but succeeds in Fixed mode.
  - Inputting a wrap-around route (e.g. `Esplanade` to `Ballygunge`) returns wrong fare or fails in Buggy mode, but correctly calculates 17 km -> ₹52 fare in Fixed mode.
  - CLI usage: `node src/cli.js --source Esplanade --destination Ballygunge --mode fixed` outputs `Fare: ₹52`, whereas `--mode buggy` outputs wrong results or errors.


Prompt 2
what source and destination i can use for testing

ans:
You can use any of the following **6 stops** on our circular route:

* **Alipore**
* **Ballygunge**
* **Chowringhee**
* **Dharmatala**
* **Esplanade**
* **Flury's**

*(Note: The search input is case-insensitive, so typing `alipore` or `ALIPORE` will work perfectly in Fixed Mode, but will fail in Buggy Mode).*

### 💡 Try these sample inputs:

1. **Standard Route (Forward)**
   * **Source**: `Ballygunge`
   * **Destination**: `Esplanade`
   * *Expected Distance*: 11 km
   * *Expected Fare*: ₹34 INR

2. **Circular Wrap-around Route (Destination before Source)**
   * **Source**: `Esplanade`
   * **Destination**: `Ballygunge`
   * *Expected Distance*: 17 km (wraps from Esplanade ➔ Flury's ➔ Alipore ➔ Ballygunge)
   * *Expected Fare*: ₹52 INR *(Buggy mode fails here and calculates 11 km)*

3. **Same Stop Error Check**
   * **Source**: `Alipore`
   * **Destination**: `Alipore`
   * *Expected Result*: `INVALID INPUT` *(Buggy mode fails here and returns ₹0)*

Prompt 3:
the project is not functioning properly (the amount is showing) please fully check it

last:
change the city name use as eg:pune ,mumbai,etc.