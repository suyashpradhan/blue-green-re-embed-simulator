# Blue-Green Re-Embed Simulator

A learning project exploring blue-green deployment strategies for embedding re-indexing using Next.js and Transformers.js.

## Overview

This simulator demonstrates how to perform safe, zero-downtime re-embedding operations using a blue-green deployment pattern. Run embeddings in parallel on separate instances and switch traffic between them without interrupting service.

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open your browser to http://localhost:3000 to access the simulator.

### Production Build

```bash
npm run build
npm start
```

## Tech Stack

- Next.js 14 with React 18
- Transformers.js for local embedding generation
- Tailwind CSS for styling
- Framer Motion for animations
- TypeScript for type safety

## Features

- Real-time embedding re-indexing simulation
- Blue-green deployment visualization
- Interactive controls for testing deployment strategies
- Local inference without external API calls

## Learning Resources

This project is part of a learning journey into:
- Deployment strategies for data pipeline migrations
- Embedding model updates without downtime
- Client-side ML inference in web applications
