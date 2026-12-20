# CaterPro (client)

CaterPro is a catering service management platform. Customers compare packages with full menus and a fixed price per person, send a booking request, and pay after the event. Caterers manage packages and events. Admins run the platform.

**Live URL:** add after deployment

## Key features
- Public pages with backend search, category and price filters, sorting and pagination
- Email and Google sign-in (Better Auth), with role-based dashboards for customer, manager and admin
- Booking flow with progress tracking and a server-calculated total
- Stripe payment after completion, payment history and refunds
- CaterPro Assistant (Gemini) that recommends real packages
- Charts, notifications, responsive tables and confirmation dialogs

## npm packages
next, react, react-dom, typescript, tailwindcss, tw-animate-css, radix-ui, class-variance-authority, clsx, tailwind-merge, better-auth, motion, sonner, recharts, lucide-react, react-icons, @fontsource-variable/bricolage-grotesque, @fontsource-variable/figtree

## Run locally
1. Start the server project first (see its README).
2. `cp .env.example .env.local`
3. `npm install && npm run dev`, then open http://localhost:3000

## Deploy (Vercel)
Set `API_URL` to the deployed server URL **before** building, because the `/api` proxy is fixed at build time. No secrets belong in this project.
