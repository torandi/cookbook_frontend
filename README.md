Cookbook frontend

## Technologies
* React
* Next.js
* Material UI (Mui) for ui components
* Tailwind css for css classes
* zustand for complex state management

## Getting Started

Install pnpm, and run

```
pnpm install
```

Then copy config.example.json to config.json

Then run the following to start the development server

```
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Recipe search

The recipe list can be filtered by cuisine, included or excluded tags, time
(total or active, in minutes), and spiciness. Range endpoints are inclusive
and may be left open.
Recipes without a time only match an open time range; recipes without a
specified spiciness are included in "Ingen hetta". Results are random by
default, or can be sorted by name or total time. Grouping by cuisine orders groups by name when sorting by name
and randomly otherwise; the chosen sort applies within each group. Recipes
without a total time appear last when sorting by time. Cuisine headings can be
used to collapse or expand individual groups.

## Structure / Code overview

Using the "app router" version of next.js, see
https://nextjs.org/docs/15/app/getting-started/project-structure

layout.ts is the root layout and main entrypoint. Wraps all other pages


### Zustand
Zustand is used for state management https://zustand.docs.pmnd.rs/learn/getting-started/introduction