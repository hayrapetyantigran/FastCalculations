# Fast Calculations

A lightweight, no-build website for quick financial and investment calculations. Create custom calculator cards with configurable inputs and formulas — useful for crypto, real estate, loans, fitness, auctions, or any scenario where you repeatedly apply the same math.

No signup, no server, no install. Open `index.html` in a browser and start calculating.

---

## Getting Started

1. Open `index.html` in any modern browser
2. Use the pre-built calculators right away, or click **+ New** to create your own
3. Type numbers into the input fields — the result updates automatically

---

## The Calculator Card

Each calculator lives in its own card. Here is what every card contains:

- **Title** — the name of the calculator
- **Description** — a short explanation of what it computes
- **Formula** — shown in green, in human-readable form (e.g. `(sell - buy)^(qty)`)
- **Input fields** — one per variable in the formula
- **Result** — updates instantly as you type; shows prefix/suffix formatting (e.g. `$1,234.56`)
- **Copy button** — copies the result number to the clipboard
- **Reverse solve** — solve backwards: enter a target result, pick which variable to find
- **Sensitivity chart** — pick any input to see a curve of how the result changes as that value varies
- **History** — the last 8 results for that card, recorded after you stop typing

---

## Pre-built Calculators

The following calculators are included by default:

| Name | What it computes |
|---|---|
| Percentage | X% of a value |
| Profit / Loss | Gain or loss from buy → sell price × quantity |
| ROI % | Return on investment as a percentage |
| Markup Price | Base price after adding a markup % |
| Break-Even Units | Units to sell to cover fixed costs |
| Discount | Final price after applying a discount % |

---

## Templates Library

Click **Templates** in the header (or press `T`) to browse 40+ ready-made calculators across seven categories:

| Category | Examples |
|---|---|
| Finance | Compound interest, inflation, Rule of 72, currency conversion |
| Real Estate | Monthly mortgage, rental yield, cap rate, price per sq ft |
| Loans | Monthly payment, total interest, max borrowing, DTI ratio |
| Crypto & Trading | Position size, liquidation price, leveraged PnL, DCA average, impermanent loss |
| Fitness & Health | BMI, BMR calories, one rep max, pace, body fat % |
| Business | Gross margin, CLV, CPA, conversion rate, MRR |
| Everyday | Tip, split bill, fuel cost, unit price comparison |

Click **+ Add** on any template to add it to your board. Already-added templates show as "Added". Use the search bar to filter across all categories.

---

## Creating a Custom Calculator

1. Click **+ New** in the header (or press `N`)
2. Fill in:
   - **Name** — displayed as the card title
   - **Description** (optional) — shown below the title
   - **Inputs** — add one row per variable; each row has a label (shown to the user) and a variable name (used in the formula). Variable names are auto-generated from labels.
   - **Formula** — an expression using your variable names (see syntax below)
   - **Result Label** — the label shown above the result (e.g. "Monthly Payment")
   - **Prefix** — text before the number (e.g. `$`)
   - **Suffix** — text after the number (e.g. `%`)
3. Click **Save**

---

## Formula Syntax

Write formulas using variable names and standard math operators.

### Basic operators

| Operation | Write |
|---|---|
| Add | `a + b` |
| Subtract | `a - b` |
| Multiply | `a * b` |
| Divide | `a / b` |
| Parentheses | `(a + b) * c` |

### Shorthand (recommended)

| Operation | Write | Example |
|---|---|---|
| Power / exponent | `a^b` | `principal^years` |
| Square root | `√x` | `√area` |
| Absolute value | `\|x\|` | `\|profit\|` |

### Math functions

| Function | Write |
|---|---|
| Power | `Math.pow(base, exp)` |
| Square root | `Math.sqrt(x)` |
| Natural log | `Math.log(x)` |
| Log base 10 | `Math.log10(x)` |
| Round | `Math.round(x)` |
| Floor | `Math.floor(x)` |
| Ceiling | `Math.ceil(x)` |
| Minimum | `Math.min(a, b)` |
| Maximum | `Math.max(a, b)` |

### Multi-step formulas (referencing other calculators)

You can use the result of another calculator in your formula by writing `$Name`, where `Name` is the exact name of another card.

Example: if you have a card called **Profit**, you can write `$Profit * 0.3` in a tax calculator to compute 30% tax on whatever the Profit card last calculated.

---

## Reverse Solve

Every card has a **Reverse solve** toggle below the result. Use it when you know the answer and want to find an input.

Example on the **Mortgage** card:
- You know you can afford $1,200/month
- Enter `1200` as the target result
- Select "Loan Amount" as the variable to solve for
- The card tells you the maximum loan you can take

---

## Sensitivity Chart

The dropdown below the result labeled "Sensitivity chart…" lets you pick one input variable. A curve appears showing how the result would change if that variable ranged from 50% to 150% of its current value. The dot marks your current position on the curve.

Useful for questions like: *"How does my ROI change if the buy price shifts by ±50%?"*

---

## Themes

Click **Theme** in the header to open the theme panel.

**Presets:**

| Preset | Description |
|---|---|
| Dark | Default dark blue-gray |
| Light | Clean white/gray |
| Midnight | Deep blue with purple accents |
| Solarized | Warm cream tones |
| Nord | Arctic blue-gray |

**Custom colors:** Use the color pickers to set any of 10 individual colors — page background, card background, input background, borders, text, accents, result numbers, and formula text. Selecting any color automatically switches to the "Custom" preset. All theme settings are saved and restored on reload.

---

## Sharing & Portability

### Share a single calculator
Click the **link icon** (🔗) on any card. The calculator's configuration is encoded into a URL and copied to your clipboard. When someone opens the link, the calculator is automatically added to their board.

### Share with pre-filled values
The same link icon encodes your current input values too. The recipient opens the link and sees the inputs already filled in.

### Save all calculators as a link
Click **Save as Link** to encode your entire calculator set into a URL. Bookmark it or open it on another device — all your calculators load instantly. No account needed.

### Export to file
Click **Export** to download all your calculators as a `fast-calculations.json` file.

### Import from file
Click **Import** to load calculators from a JSON file. Duplicates (matched by name and formula) are automatically skipped.

---

## History

Each card keeps a log of the last 8 results at the bottom. A new entry is recorded 600ms after you stop typing, so typing a full number produces one entry rather than one per digit.

Each history entry shows the input values used and the formatted result.

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `N` | Open "New Calculator" |
| `T` | Open Templates |
| `Enter` (in input field) | Move to next input field, or next card if on the last input |
| `Escape` | Close any open modal |

Shortcuts only trigger when focus is not inside a text field.

---

## Drag & Drop

Drag the **≡ handle** on the left of any card title to reorder cards. The new order is saved automatically.

---

## Duplicate a Card

Click the **⊘ button** on any card to create a copy of it immediately below. Useful for comparing two scenarios side by side — for example, two different loan amounts or two different crypto entry prices.

---

## Install as Mobile App (PWA)

Fast Calculations is a Progressive Web App. On mobile or desktop:

1. Open the page in Chrome or Safari
2. Tap the browser menu → **"Add to Home Screen"** (iOS) or **"Install App"** (Chrome)
3. The app installs to your home screen and works fully offline

All your calculators and theme settings are stored locally on the device.

---

## Project Structure

```
index.html          — main page and modal markup
styles/main.css     — all styling, CSS variables for theming
js/main.js          — calculator logic, rendering, history, sharing, theme, PWA
js/templates.js     — all template definitions
manifest.json       — PWA manifest
sw.js               — service worker for offline support
icons/              — app icons (192×192, 512×512)
```
