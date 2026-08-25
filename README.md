# Bus Ticket Fare Calculator (Circular Route Diagnostics)

This repository contains a Node.js utility and diagnostic web application for calculating bus ticket fares on a circular route. It is designed to reproduce route calculation bugs—such as linear traversal instead of circular wrap-arounds, lack of case-normalization, and incorrect same-source-destination handling—and demonstrate their resolved implementations.

---

## 🚌 Circular Route Configuration

Our transit system operates a clockwise unidirectional ring route:

```mermaid
graph TD
  A[Mumbai] -- 4 km --> B[Pune]
  B -- 6 km --> C[Nashik]
  C -- 3 km --> D[Shirdi]
  D -- 2 km --> E[Aurangabad]
  E -- 5 km --> F[Nagpur]
  F -- 8 km --> A
```

### Route Stops & Segment Distances
* **Mumbai** ➔ **Pune**: 4 km
* **Pune** ➔ **Nashik**: 6 km
* **Nashik** ➔ **Shirdi**: 3 km
* **Shirdi** ➔ **Aurangabad**: 2 km
* **Aurangabad** ➔ **Nagpur**: 5 km
* **Nagpur** ➔ **Mumbai**: 8 km (circular wrap-around segment)
* **Total Loop Distance**: 28 km

### 💳 Fare Structure (INR)
* **Base Fare**: ₹10 (covers up to the first 3 km)
* **Distance Fare**: ₹3 per km for every kilometer beyond the initial 3 km.
* **Formulas**:
  * If distance $\le$ 3 km: $\text{Fare} = 10 \text{ INR}$
  * If distance $>$ 3 km: $\text{Fare} = 10 + (\text{Distance} - 3) \times 3 \text{ INR}$

---

## 🐛 Reproduced Bugs & Fixes

| Bug Type | Buggy Behavior | Fixed Behavior |
| :--- | :--- | :--- |
| **Case Normalization** | Case-sensitive lookup. Typing `mumbai` instead of `Mumbai` throws an error. | Standardizes inputs with `.trim().toLowerCase()` prior to lookup. |
| **Same Stop Validation** | Returns ₹0 fare instead of raising an error. | Raises an `INVALID INPUT` exception (as source & destination cannot be identical). |
| **Circular Wrap-around** | Computes linear distances using index range slices: `Math.abs(destIndex - srcIndex)`. Traveling backwards (e.g. Aurangabad to Pune) calculates reverse linear segments (11 km) instead of circular wrap-around (17 km). | Traverses circular sequence clockwise continuously: `index = (index + 1) % stops.length` until reaching destination. |
| **Fare Formula** | Uses flat ₹3/km rate with no base fare threshold. | Implements ₹10 base fare with ₹3/km incremental rate correctly. |

---

## 🚀 Setup & Installation

1. **Clone or navigate into the repository**:
   ```bash
   cd "Entrata task 2"
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```

---

## 🛠️ How to Run & Verify

### 1. Run Automated Test Suite
Verify bug reproductions and fixes using Node's native test runner (no third-party test framework required):
```bash
npm run test
```
The test output will explicitly assert buggy failures and verify that the fixed logic passes all test cases (case-insensitive routing, error validation, forward travel, and circular wrap-around).

### 2. Run Command-Line Interface (CLI)
Calculate fares directly from your terminal:
```bash
# Calculate using fixed mode (Default)
node src/cli.js --source Aurangabad --destination Pune

# Calculate reproducing the bug
node src/cli.js --source Aurangabad --destination Pune --mode buggy

# Test case insensitivity (fails in buggy, succeeds in fixed)
node src/cli.js -s mumbai -d pune -m fixed
node src/cli.js -s mumbai -d pune -m buggy
```

### 3. Launch Interactive Diagnostics Web App
Open the visual dashboard in your browser:
```bash
npm start
```
* **URL**: [http://localhost:3000](http://localhost:3000)
* **Features**:
  * **Dynamic Inputs**: Test typing mixed casings or invalid stops.
  * **Quick Badges**: Click badges or circular map nodes directly to plot routes.
  * **SVG Path Visualizer**: Renders the route path taken. Check the difference between "Fixed Visualization" (clockwise sweep) and "Buggy Visualization" (index order sweep).
  * **Live Test Dashboard**: Click "Run Tests" in the visual page to execute all scenarios side-by-side and see real-time status.
