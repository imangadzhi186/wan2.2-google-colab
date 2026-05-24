# AI Video Generator

A modern web app for generating AI videos from text prompts. Built with Next.js, Tailwind CSS, and integrations with leading AI video providers.

## Features

- **Text-to-Video Generation** - Describe what you want to see and get an AI-generated video
- **Multiple AI Providers** - Choose between Replicate and fal.ai
- **Multiple Models** - LTX-2 (with audio), Wan 2.2 Fast, Mochi 1, Wan 2.7
- **Configurable Settings** - Aspect ratio, duration, negative prompts
- **Video Gallery** - Browse and download all your generated videos
- **Local Storage** - API keys and generation history persist in your browser
- **Dark Theme** - Sleek, modern dark UI

## Getting Started

### Prerequisites

You'll need an API key from at least one of the supported providers:

- **Replicate** - Get your API token at [replicate.com/account/api-tokens](https://replicate.com/account/api-tokens)
- **fal.ai** - Get your API key at [fal.ai/dashboard/keys](https://fal.ai/dashboard/keys)

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Usage

1. Click **Settings** in the header
2. Enter your API key for your preferred provider
3. Write a text prompt describing the video you want
4. Select a provider and model
5. Click **Generate Video**
6. Wait for the video to be generated (this can take a few minutes)
7. Watch, download, or generate more videos

## Supported Models

| Provider | Model | Description |
|----------|-------|-------------|
| Replicate | LTX-2 Distilled | First open-source audio-video model, generates 1080p with synchronized sound |
| Replicate | Wan 2.2 Fast | Alibaba's fast text-to-video, ~30s generation at $0.05/video |
| Replicate | Mochi 1 | By Genmo, 10B param model with high-fidelity motion |
| fal.ai | Wan 2.7 | Latest Wan model with audio support, up to 1080p 15s |

## Tech Stack

- [Next.js](https://nextjs.org) (App Router)
- [Tailwind CSS](https://tailwindcss.com)
- [Replicate](https://replicate.com) API
- [fal.ai](https://fal.ai) API
- [Lucide Icons](https://lucide.dev)
- TypeScript

## Architecture

- `src/app/page.tsx` - Main page with video generation UI
- `src/app/api/generate/route.ts` - API route that dispatches to AI providers
- `src/app/api/status/route.ts` - Polling endpoint for generation status
- `src/lib/providers.ts` - Provider integrations (Replicate, fal.ai)
- `src/lib/types.ts` - Shared types and provider config
- `src/components/` - Reusable React components
