# Personal Finance Tracker 💰

A full-stack React application designed to help users track their income, expenses, and internal transfers. Built with modern UI principles and connected to a live PostgreSQL database.

## Features
- **Dashboard:** Visualizes monthly spending using Recharts (Pie & Bar charts).
- **CRUD Operations:** Create, Read, Update, and Delete financial transactions.
- **Dynamic Settings:** Users can add custom categories with color-coding and manage multiple account sources.
- **Currency Support:** Dynamic formatting for ₹, $, €, and £ based on user preference using Web Storage API.

## Tech Stack
- **Frontend:** React, Tailwind CSS (v4), React Router
- **Icons & Charts:** Lucide-React, Recharts
- **Backend/Database:** Supabase (PostgreSQL)

## Setup for Development
1. Clone the repository
2. Run `npm install`
3. Create a `.env` file with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
4. Run `npm run dev`


# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
