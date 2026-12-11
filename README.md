# cinestream  — Personal Binge-Watch Tracker & Review Diary

## Project Description
CineStream is a responsive, multi-page web application developed for IMS566. Styled with a pastel scrapbook theme, it allows users to log in, track their watching progress across anime, TV series and movies, visualize their viewing breakdown through interactive charts and write personal episode or movie reviews.

## Features Included
- Simulated Authentication (`login.html`): Client side login validation using `sessionStorage` with clear error feedback for invalid credentials, automatic route protection across pages, and a logout confirmation prompt.
- Interactive Dashboard (`index.html`): Displays live watch Count summaries, recent scrapbook activity updates and two dynamic Chart.js visualizations Shows by Format bar chart and Watchlist Status doughnut chart synced directly to the user watchlist.
- Watchlist Collection (`watchlist.html`): Structured progress table featuring color-coded format badges (`Anime`, `TV Series`, `Movie`),  format category filtering, interactive status dropdowns (`Watching`, `Completed`, `Up Next`) and a quick-add form saved via `localStorage`.
- Episode & Movie Review Diary (`reviews.html`): Personal review logbook with a quick entry form for adding star ratings, dates and scrapbook notes that persist across page refreshes via `localStorage`.

## Instructions to Test Login
1. Open the live GitHub Pages website link (or `login.html` in Google Chrome).
2. Enter the demo login credentials:
   - Email: `admin@cinestream.com`
   - Password: `cinema123`
3. Use the top horizontal navigation bar (`Home`, `Watchlist`, `Review Log`, `Log Out`) to explore all pages.

## Frameworks & Libraries Used
- Bootstrap 5 (v5.3.3): Front-end CSS framework for responsive base styling and cross-device compatibility.
- Chart.js: JavaScript data visualization library used to render interactive bar and doughnut charts on the dashboard.
- Google Fonts (`Fredoka` & `Nunito`): Custom typography for playful scrapbook headings and readable body text.
- HTML5, Custom CSS3 & Vanilla JavaScript: Core semantic page structure, pastel gingham scrapbook styling, DOM search/filtering and browser `localStorage`/`sessionStorage` state management.
