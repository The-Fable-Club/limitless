# Limitless

The site for **Limitless**, a 24-hour offline open innovation AI hackathon by The Fable Club at VIT Chennai, 7 and 8 January 2027.

Live at **https://limitless.thefableclub.com**.

By [Sharann Manojkumar](https://github.com/Sharann-del).

## Run it

There is no build step. Serve the `public` folder with anything:

```
python3 -m http.server 4173 -d public
```

## Change it

- `public/index.html`: most of the event details
- `public/js/content.js`: dates, schedule, sponsors, internship partners, what to bring
- `public/js/film.js`: the scroll film, scene by scene, drawn by the small WebGL2 renderer in `gl.js`
- `public/js/art.js`: the key art as geometry
- `public/css/style.css`: all styles, dark and light

If a schedule time changes, change it in `content.js` (`DAY` and `ITINERARY`) and in `STOPS` in `film.js`.

`tools/` holds the scripts that turned Inter Tight's outlines into `glyphs.js`. They are not needed to run the site.

## Deploy

Vercel project `limitless` under The Fable Club: `vercel deploy --prod --scope the-fable-club`. Settings and security headers are in `vercel.json`.

## Credits

Inter Tight and STIX Two Text (SIL Open Font License), Lenis (MIT). Sponsor logos belong to their owners.
