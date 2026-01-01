# <p align="center">📦 RoyalTrack</p>

<p align="center">
  <strong>Effortless Royal Mail Tracking directly within Shopify.</strong>
</p>

<p align="center">
  <img src="icons/Banner.png" alt="RoyalTrack Banner" width="600">
</p>

> [!WARNING]
> **Early Alpha Version**: This project is in its very initial stages. Expect bugs, UI inconsistencies, and potential crashes. Use with caution.

<p align="center">
  <img src="https://img.shields.io/badge/version-1.2.0-blue.svg" alt="Version">
  <img src="https://img.shields.io/badge/platform-Chrome-orange.svg" alt="Platform">
  <img src="https://img.shields.io/badge/integration-Shopify-green.svg" alt="Integration">
  <img src="https://img.shields.io/badge/license-MIT-lightgrey.svg" alt="License">
</p>

---

## 🌟 Overview

    **RoyalTrack** is a Chrome Extension designed for Shopify merchants and support teams who frequently handle Royal Mail shipments. It eliminates the friction of manual tracking by intercepting tracking links within the Shopify Admin and fetching real-time status updates directly, without ever leaving your current tab.

## ✨ Key Features

- **🚀 Instant Interception**: Automatically detects and intercepts Royal Mail tracking links in Shopify Admin.
- **👁️ Background Fetching**: Uses a non-intrusive background process to fetch the latest tracking details from `royalmail.com`.
- **💎 Elegant Overlay**: Displays status, estimated delivery, and tracking numbers in a sleek overlay.

## 🛠️ Technical Architecture

RoyalTrack is built with a robust messaging architecture to handle cross-origin constraints:

1.  **`shopify_interceptor.js`**: Listens for clicks on Royal Mail links in Shopify and triggers the fetch.
2.  **`background.js`**: Orchestrates a tiny, hidden popup window to navigate to Royal Mail's tracking page without stealing user focus.
3.  **`royalmail_content.js`**: A specialized content script that parses the Royal Mail Single Page App (SPA) once the tracking data is loaded.
4.  **`overlay.css`**: Provides the styling for the real-time status display.

## 🚀 Installation & Setup

### Developer Mode
1.  **Clone/Download** this repository.
2.  Open Chrome and navigate to `chrome://extensions/`.
3.  Enable **Developer mode** (toggle in the top right).
4.  Click **Load unpacked** and select the root directory of this project.
5.  Ensure the extension is active and visit your Shopify Admin panel.

## 🔍 Usage

Once installed:
- Go to any order page in **Shopify Admin**.
- Click on a **Royal Mail tracking number** link.
- Watch as the **RoyalTrack Overlay** appears with the current shipment status!

---

<p align="center">Made with ❤️ for efficient merchants.</p>
