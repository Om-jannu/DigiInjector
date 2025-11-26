# Digispark IDE - Frontend

A modern web-based IDE for building, compiling, and flashing Digispark payloads.

## Features

- **No-Code Builder**: Drag-and-drop interface for creating payloads visually
- **Code Editor**: Full-featured Monaco editor for writing Arduino/C++ code
- **Project Management**: Save, load, and export projects
- **Compile Integration**: Compile code to .hex files via backend API
- **Companion App Integration**: Flash to Digispark via companion Electron app
- **Code Preview**: Real-time preview of generated code
- **Block Library**: Pre-built blocks for common actions

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- shadcn/ui components
- Monaco Editor
- Zustand (state management)
- React Router
- dnd-kit (drag and drop)

## Setup

### Install Dependencies

```bash
cd frontend
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:3000
```

## Project Structure

```
src/
├── components/        # React components
│   ├── ui/           # shadcn/ui components
│   ├── NoCodeBuilder.tsx
│   ├── CodeEditor.tsx
│   ├── PreviewPane.tsx
│   └── ...
├── pages/            # Page components
│   ├── LandingPage.tsx
│   └── EditorPage.tsx
├── stores/           # Zustand stores
│   ├── projectStore.ts
│   ├── compileStore.ts
│   └── companionStore.ts
├── services/         # API services
│   ├── compileService.ts
│   ├── companionService.ts
│   └── codeGenerator.ts
├── types/            # TypeScript types
└── lib/              # Utilities
```

## Usage

1. **Create a Project**: Choose No-Code or Code Editor mode
2. **Build/Edit**: Add blocks or write code
3. **Preview**: See generated code in real-time
4. **Compile**: Click compile to generate .hex file
5. **Flash**: Use companion app to flash to Digispark

## Companion App

The frontend communicates with a companion Electron app for flashing. The companion app should:

- Run a WebSocket server on `ws://localhost:8765`
- Run an HTTP server on `http://localhost:8765`
- Handle `/health` endpoint
- Handle `/detect` endpoint for Digispark detection
- Accept flash commands via WebSocket

## License

MIT
