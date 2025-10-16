# Gestión Hatzalah - Web Application

Modern web application for managing volunteers, supplies, and reports using Next.js, HeroUI, and Tailwind CSS v4.

## Features

- 🎨 **Light/Dark Theme Toggle** - Switch between themes with a single click in the navbar
- 📱 **Responsive Design** - Mobile-first approach with HeroUI components
- 🚀 **Fast Performance** - Built with Next.js 15 and Turbopack
- 🎯 **Type-Safe** - Full TypeScript support
- 💅 **Modern UI** - HeroUI component library with Tailwind CSS v4

## Tech Stack

- **Framework:** Next.js 15.5.5
- **UI Library:** HeroUI 2.8.5
- **Styling:** Tailwind CSS v4
- **Theme Management:** next-themes
- **Animations:** Framer Motion
- **Language:** TypeScript 5

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm, yarn, or pnpm

### Installation

1. Navigate to the web directory:
```bash
cd web
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
web/
├── src/
│   ├── app/
│   │   ├── insumos/         # Supplies management page
│   │   ├── profile/         # User profile page
│   │   ├── reportes/        # Reports page
│   │   ├── voluntarios/     # Volunteers management page
│   │   ├── globals.css      # Global styles with Tailwind
│   │   ├── layout.tsx       # Root layout with providers
│   │   ├── page.tsx         # Landing page with hero section
│   │   └── providers.tsx    # Theme & UI providers wrapper
│   └── components/
│       └── AppNavbar.tsx    # Navigation bar with theme toggle
├── public/                  # Static assets
└── package.json
```

## Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Navigation

- **Home (/)** - Landing page with hero section and CTAs
- **/voluntarios** - Volunteers management
- **/insumos** - Supplies inventory
- **/reportes** - Reports and analytics
- **/profile** - User profile with avatar

## Theme System

The application uses `next-themes` for seamless theme management:

- **Default theme:** Light mode
- **Toggle button:** Located in navbar (sun/moon icon)
- **Persistence:** User preference saved across sessions
- **Smooth transitions:** No flash of unstyled content

## Components

### AppNavbar
Main navigation component featuring:
- **Logo** - Clickable brand logo that navigates to home
- **Navigation links** - Voluntarios, Insumos, Reportes
- **Theme toggle** - Button to switch between light/dark modes
- **User profile** - Doctor icon avatar with name and role
- **Mobile menu** - Responsive hamburger menu for small screens

## Customization

### Changing User Information
Edit the `user` object in `src/components/AppNavbar.tsx`:
```tsx
const user = {
  name: "Your Name",
  role: "Your Role",
};
```

### Adding Navigation Items
Update the `menuItems` array in `src/components/AppNavbar.tsx`:
```tsx
const menuItems = [
  { href: "/your-route", label: "Your Label" },
  // ...
];
```

### Theme Colors
Customize colors in `src/app/globals.css` using CSS variables.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
