# Limitless

The site for **Limitless**, a free 24-hour open innovation AI hackathon by The Fable Club at VIT Chennai, 7–8 January 2027.

Live at **https://limitless.thefableclub.com**. The same page also lives on the club site at thefableclub.com/limitless.

Front end by [Sharann Manojkumar](https://github.com/Sharann-del), first built inside [fable-site](https://github.com/The-Fable-Club/fable-site) and carried over here with its history.

## Run it

```
npm install
npm run dev
```

The page is `src/app/page.tsx`; its parts are in `src/components/limitless/`. Club details (name, email, socials) are in `src/lib/content.ts`.

## Deploy

Vercel project `limitless` under The Fable Club, deployed from the CLI: `vercel deploy --prod --scope the-fable-club`.
