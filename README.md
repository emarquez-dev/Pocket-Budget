# Personal Finance

A personal finance application for managing monthly budgets, tracking expenses, and monitoring spending by category.

Built with **React Native, Expo, TypeScript, and SQLite**, with support for installation as a Progressive Web App (PWA).

## Live Application

**[Open Personal Finance](https://finanzas-personales.marqueze145.workers.dev)**

The application can be installed on mobile devices and used offline after the initial visit and resource caching.

## Features

- **Monthly budgets:** Set a total budget for each month.
- **Category budgets:** Allocate monthly budgets across different expense categories.
- **Expense tracking:** Create, edit, and delete transactions.
- **Spending overview:** Monitor total expenses, remaining budget, and category spending.
- **Recurring expenses:** Create monthly or yearly recurring expense templates.
- **Pending recurring expenses:** Confirm or dismiss recurring expenses before they affect the budget.
- **Local data storage:** Financial information is stored locally on the device.
- **Offline support:** Access the application without an Internet connection after the initial setup and resource caching.

## Installation

Personal Finance is available as a Progressive Web App (PWA). No Expo Go installation or user account is required.

### iPhone (iOS)

1. Open the application URL using **Safari**.
2. Tap the **Share** button.
3. Select **Add to Home Screen**.
4. Choose a name for the application.
5. Tap **Add**.

The application will appear on your home screen and can be opened independently of Safari.

### Android

1. Open the application URL using **Google Chrome**.
2. Open the browser menu.
3. Select **Install app** or **Add to Home screen**.
4. Confirm the installation.

The application will appear in your app launcher.

### Desktop

Open the application URL using a supported browser. If installation is available, use the install option in the browser's address bar or menu.

## Running Locally

### Requirements

- Node.js (LTS recommended)
- npm
- Git

### Setup

Clone the repository:

```bash
git clone https://github.com/emarquez-dev/Finanzas-Personales.git
cd Finanzas-Personales/personal-finance
```

Install dependencies:

```bash
npm install
```

Start the web development server:

```bash
npx expo start --web
```

### Production Build

Generate the static web build and the Workbox service worker:

```bash
npm run build:web
```

The generated application will be available in the `dist/` directory.

To preview the production build locally:

```bash
npm run preview:web
```

The preview server includes the headers required for cross-origin isolation and SQLite WebAssembly support.

## Deployment

The application is deployed using **Cloudflare Workers**.

To deploy a new version:

```bash
npm run build:web
npx wrangler deploy
```

The `wrangler.json` configuration defines the `dist/` directory as the static assets directory.

## Data and Privacy

Personal Finance is designed for local, individual use.

- No user account is required.
- No backend or cloud database is used.
- Each device maintains its own independent database.
- Financial information is not automatically synchronized between devices.
- Clearing browser site data or uninstalling the application may permanently erase locally stored information.

**Important:** There is currently no automatic cloud backup or synchronization. Consider this before changing devices or clearing browser data.

## Technology Stack

- **React Native** — Cross-platform application framework.
- **Expo** — Development and web build tooling.
- **TypeScript** — Type-safe application code.
- **Expo Router** — File-based navigation.
- **Expo SQLite** — Local database.
- **Progressive Web App (PWA)** — Installable web application.
- **Workbox** — Service worker generation and offline resource caching.
- **Cloudflare Workers** — Application hosting and deployment.

## Compatibility

The application is designed for:

- iOS (Safari)
- Android (Google Chrome)
- Desktop browsers with PWA support

Initial access to the hosted application requires an Internet connection. Offline availability depends on the browser's support for PWA features and successful resource caching.
