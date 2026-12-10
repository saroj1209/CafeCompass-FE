# CafeCompass (prototype)

React + Express + plain CSS. All café data is sample data, not live listings.

## Run
    npm install express react react-dom
    npm install -D vite @vitejs/plugin-react
    npm run server     # API on http://localhost:5000
    npm run dev        # app on http://localhost:5173 (proxies /api to the server)

## Test (optional)
    npm install -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom
    npm test

## Pages (hash routes)
    #/            Discover (Home)       #/explore   Feed and Map views
    #/profile     Profile, recently viewed, photos, settings
    #/search      Search and filters    #/mood      Mood discovery
    #/cafe/:id    Café details          #/saved     Saved cafés

## Where things live
    server/cafes.js, details.js   sample data and detail generator
    src/services/                 recommendationService.js (mock engine), mapService.js (directions link)
    src/utils/                    feed.js (filter and sort), moodMatch.js, geo.js
