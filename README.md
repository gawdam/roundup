# RoundUp: Mindful shopping (Chrome Extension)

**Price Rounder & Masker** is a Chrome extension designed to combat "Charm Pricing" (e.g., $9.99 → $10.00) and reduce impulsive spending. It simplifies the browsing experience by rounding prices to the nearest logical whole number and optionally masking them behind a blur effect that can be revealed with a single click.

## ✨ Key Features

* **Smart Rounding Logic**: Automatically detects and rounds prices based on custom psychological rules (e.g., ends in 8 or 9 -> round to next 10).
* **Price Masking**: Blurs prices on websites to force intentional decision-making.
* **Reveal on Click**: Left-click a blurred price to instantly reveal it.
* **Multi-Currency Support**: Switch between INR (₹), USD ($), EUR (€), and GBP (£) with localized formatting.
* **Safety Shield**: Built-in domain filter to prevent accidental masking on sensitive sites like Gmail, Google Docs, and Banking portals.
* **Generic Container Detection**: Handles complex HTML structures where symbols and numbers are split across multiple elements (e.g., IKEA or modern React/Next.js sites).

## 🛠️ Technical Implementation

### Core Components

* **`content.js`**: Uses a `TreeWalker` and `MutationObserver` to scan the DOM for currency patterns and inject rounding/masking logic without breaking the site's layout.
* **`manifest.json`**: Implements Manifest V3 for modern security and performance standards.
* **`styles.css`**: Provides GPU-accelerated blur filters for the masking feature.

### Rounding Algorithms

The extension uses a multi-tier rounding approach:

1. **Decimal Catch**: Any non-whole number is rounded up (Ceil).
2. **Charm Catch**: Numbers ending in 8 or 9 are rounded to the nearest 10.
3. **Big Number Catch**: Large figures ending in 90 or 900 are rounded to the nearest 100 or 1000 respectively.

## 🚀 Getting Started

### Prerequisites

* Google Chrome, Brave, or any Chromium-based browser.

### Installation

1. **Clone the repository**:
```bash
git clone https://github.com/yourusername/price-rounder-masker.git

```


2. **Load in Chrome**:
* Open Chrome and navigate to `chrome://extensions/`.
* Enable **Developer mode** (toggle in the top right).
* Click **Load unpacked**.
* Select the folder containing the project files.



## 📂 Project Structure

```text
├── manifest.json    # Extension configuration
├── content.js       # Main logic for DOM manipulation
├── popup.html       # UI for the extension settings
├── popup.js         # Logic for the popup UI
├── styles.css       # Masking and blur styling
├── background.js    # Service worker for background tasks
└── logo.png         # Extension icon

```

## 🛡️ Privacy

This extension processes all data **locally**. No price data, browsing history, or personal information is ever sent to a server.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](https://www.google.com/search?q=LICENSE) file for details.

