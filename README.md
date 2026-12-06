# Expense Tracker — Next.js App Router port

A port of my Vite expense tracker to the Next.js App Router, built to learn
where the server/client boundary actually falls.

**Vite original:** https://github.com/charleskgho/expense-tracker
**Live (Vite version):** https://expense-tracker-dun-three-14.vercel.app

## Why this exists

The Vite app taught me React. It could not teach me server rendering, because in
Vite every line runs in the browser — there is no other option, so there is
nothing to reason about.

Porting the same app into a framework that renders components twice made the
constraints visible. About 16 lines of application code changed. Everything else
that differed was forced by one fact: **the component runs on a server first.**

## The problem worth documenting

The Vite version read `localStorage` inside a lazy `useState` initializer:

```tsx
const [expenses, setExpenses] = useState<Expense[]>(() => {
  const stored = localStorage.getItem('expenses')
  return stored ? JSON.parse(stored) : sampleExpenses
})
```

That is correct in Vite and wrong in Next.js. `localStorage` is a browser API.
The server rendering that component is a Node process, where it does not exist.

Two symptoms, one cause:

- Without a guard: `ReferenceError: localStorage is not defined`, thrown by the
  server and visible in the terminal running `npm run dev`
- With a `try/catch` around it: the error is swallowed and the server renders the
  fallback data, while the browser's first render reads whatever is actually
  stored. Different output from the same component is a hydration mismatch

`'use client'` does not fix this. A Client Component is still rendered once on
the server to produce the initial HTML. The directive grants access to hooks, not
to the browser.

## The fix, and the trap inside it

State starts empty and the read moves into an effect — effects never run during
server rendering:

```tsx
const [expenses, setExpenses] = useState<Expense[]>([])
const [hydrated, setHydrated] = useState(false)

useEffect(() => {
  try {
    const stored = localStorage.getItem('expenses')
    setExpenses(stored ? JSON.parse(stored) : sampleExpenses)
  } catch {
    setExpenses(sampleExpenses)
  }
  setHydrated(true)
}, [])

useEffect(() => {
  if (!hydrated) return
  localStorage.setItem('expenses', JSON.stringify(expenses))
}, [expenses, hydrated])
```

The `hydrated` flag is not decoration. Effects run on mount, and the write effect
runs in the same pass — when `expenses` is still the empty initial array.
Without the guard, the first thing the app does on every refresh is call
`localStorage.setItem('expenses', '[]')`, wiping the stored data before the read
has populated it. Silently, with no error.

`setHydrated(true)` sits after the `try/catch`, not inside `try` — otherwise a
corrupted storage value would skip it and writes would never resume.

## Which files need `'use client'`

| File | `'use client'` | Why |
| --- | --- | --- |
| `src/app/page.tsx` | yes | `useState`, `useEffect`, browser storage |
| `src/app/summary/page.tsx` | yes | reads `localStorage` |
| `src/components/ExpenseForm.tsx` | yes | `useState`, `onSubmit` |
| `src/components/ExpenseItem.tsx` | no | no hooks, no handlers of its own |
| `src/app/layout.tsx` | no | `next/link` works in Server Components |
| `src/types.ts`, `src/format.ts` | no | not components |

The rule I took away: put the directive at the edge of interactivity, then stop.

## Routing

Folders are routes. No router config.

```
src/app/page.tsx           →  /
src/app/summary/page.tsx   →  /summary
```

`layout.tsx` never imports a page. Next.js passes the matched page in as the
`children` prop, so the nav survives navigation and the layout only ever renders
a slot:

```tsx
<body>
  <nav>…</nav>
  {children}
</body>
```

## A note on the lint suppression

Both pages carry a scoped `eslint-disable react-hooks/set-state-in-effect` around
the load effect, with a comment explaining why. That rule exists to prevent
cascading renders and it is right in general — but `localStorage` cannot be read
during render, and a `'use client'` component is still server-rendered. The
sanctioned alternatives are `useSyncExternalStore` or a persistence library, both
out of scope for this exercise. The suppression is deliberate, not accidental.

## Deliberately not deployed

This was a learning exercise, not a product. The Vite version is the live app.
Deploying this would mean a second URL serving the same data model, starting
empty on every device, and teaching nothing that running it locally did not.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript (strict) · plain CSS

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000 — add a couple of expenses, hard-refresh, and
confirm they survive with no hydration warning in the terminal or the browser
console.
