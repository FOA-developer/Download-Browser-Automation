# A Downnload Automation

A full-stack media downloader that uses browser automation to search for and download movies, TV series, and subtitles from supported media sources, with real-time download tracking, queue management, and cancellation.
It searches for movies based onthe source you select.I built this toolt to help me downlaod moovies without having to go ott ehsite and just automating everything.
I gave my frotnend a pixel style design.

## Dev Dependencies
- Playwright : a browser automatiojn frawework
- Express js : used for the backend , data storage and Server sent events
- Axios : for my backend apis
- React.js : for my frontend
- Pixelarticons : for all my pixel art icons 
- Tailwind CSS : for styling 

## Features
- Handle duplicate filenames to avoid overwriting existing files.
- Media discovery
- Automatically start queued downloads when execution slots become available.
- Automatically detect available subtitle options.
- Save downloaded media into organized local folders.
- Manage individual download tasks using unique IDs.
- Track task statuses: queued, started, finished, failed, and cancelled.
- Receive real-time download status updates using Server-Sent Events (SSE).
- Centralized backend error handling using custom error classes.

## Available Sources
For now the only availlable source is Moviebox as this is v1 for v2 which i am currenntly working on we would include other movie anime sources with ads like NKIRI.COM and ANIMEPAHE......so you would be abel to skip ads and download your movies straight up.

## Getting Started

Follow the instructions below to set up and run Media Downloader locally.

### Prerequisites

Before getting started, ensure you have the following installed:

- **Node.js** (version 20 or later recommended)
- **npm** (included with Node.js)
- **Git**
- **Chromium** (installed through Playwright)

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/FOA-developer/Download-Browser-Automation.git
```

Navigate into the project directory:

```bash
cd Download-Browser-Automation
```

**2. Install dependencies**

Install the root dependencies, including `concurrently`:

```bash
npm install
```

Install the backend dependencies:

```bash
cd server
npm install
cd ..
```

Install the frontend dependencies:

```bash
cd client
npm install
cd ..
```

**3. Install the Playwright browser**

Playwright requires browser binaries to perform automation. Install Chromium by running:

```bash
cd server
npx playwright install chromium
cd ..
```

### Running the Application

**Development Mode**

Start both the frontend and backend development servers simultaneously:

```bash
npm run dev
```

This uses `concurrently` to launch both applications.

By default, the application is expected to run at:

- **Frontend:** `http://localhost:5173`
- **Backend:** `http://localhost:5000`

Open `http://localhost:5173` in your browser to access Media Downloader.


### Stopping the Application

Press `Ctrl + C` in the terminal running the application to stop both servers.

### Important Notes

- An internet connection is required to access the supported media source.
- Playwright launches Chromium to automate media searches and downloads.
- Downloaded media is saved locally.
- Download tasks are stored in memory and are not preserved after restarting the backend.
- Only download media you are legally authorized to access.

## Demo

https://github.com/user-attachments/assets/a9e09350-f502-4d44-b5da-de9ad302a372

