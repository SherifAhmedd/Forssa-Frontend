# Forssa-Frontend

A modern Next.js application built with TypeScript and Tailwind CSS.

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file based on `.env.example`:
   ```bash
   cp .env.example .env.local
   ```

4. Update the environment variables in `.env.local` as needed

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

### Building for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## Project Structure

```
forssa-frontend/
├── src/
│   ├── app/              # Next.js app directory (pages, layouts)
│   ├── components/       # React components
│   │   ├── layout/      # Layout components (Navbar, Footer, etc.)
│   │   └── ui/          # Reusable UI components
│   ├── config/          # Configuration files (API, constants)
│   ├── data/            # Static data and constants
│   ├── hooks/           # Custom React hooks
│   └── lib/             # Utility functions and helpers
├── public/              # Static assets
└── ...config files
```

## Tech Stack

- **Framework:** Next.js 16
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **UI Components:** Lucide React icons
- **Charts:** Recharts
- **Flow Diagrams:** XYFlow React

## Environment Variables

See `.env.example` for required environment variables.

## License

Private project