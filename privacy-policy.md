

# Privacy Policy: RoundUp
**Effective Date:** January 7, 2026

At **Price Rounder & Masker**, we believe that your shopping habits and financial data are your business and no one else's. This Privacy Policy explains how our Chrome Extension handles information.

### 1. No Data Collection

**Price Rounder & Masker does not collect, store, or transmit any personal data.** * We do not track your browsing history.

* We do not see or store your credit card information.
* We do not know what products you are looking at or what prices are being rounded.

### 2. Local Processing Only

All logic performed by the extension—including price detection, mathematical rounding, and the application of blur filters (masking)—happens **locally on your computer**. The code runs within your browser’s sandbox and does not communicate with any external servers.

### 3. Use of Storage

The extension uses the `chrome.storage.sync` API for the sole purpose of remembering your settings. This includes:

* Whether "Rounding" is enabled.
* Whether "Masking" is enabled.
* Your preferred currency (INR, USD, EUR, or GBP).

If you are signed into Chrome, these settings may be synced across your own devices by Google, but they are never accessible to us.

### 4. Domain Filtering (Safety Shield)

To protect your privacy on sensitive websites, the extension includes a hard-coded "Safety Shield" that prevents the script from running on domains such as:

* Gmail (`mail.google.com`)
* Google Docs/Sheets (`docs.google.com`)
* Banking portals and PayPal.

This ensures that private financial documents or emails are never modified or blurred by the extension's logic.

### 5. Third-Party Websites

Our extension interacts with the websites you visit to provide its service. However, it does not share any information with those third-party websites. We are not responsible for the privacy practices of the websites you choose to browse (e.g., Amazon, IKEA, etc.).

### 6. Permissions Justification

* **Storage:** To save your user preferences.
* **ContextMenus:** To allow you to manually unmask prices via the right-click menu.
* **Host Permissions (`<all_urls>`):** To allow the extension to provide rounding services across various e-commerce platforms globally.

### 7. Changes to This Policy

We may update this policy from time to time. Any changes will be reflected by the "Effective Date" at the top of this page.

### 8. Contact

If you have any questions regarding this privacy policy or the extension's behavior, you can open an issue on our [GitHub Repository] or contact the developer directly.

---
