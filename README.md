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