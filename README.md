# Lorentz Lab

An interactive special relativity visualization demonstrating **length contraction** and **relativity of simultaneity**.

## Key Concept

**Length contraction isn't just "squishing" - it arises from which events we consider simultaneous.**

When you switch from the ground frame to the train frame, the line of simultaneity tilts in the Minkowski diagram. This means different events are considered "now" in each frame, leading to different measured lengths.

## Features

- **3D WebGL Scene**: Train moving past a platform with position markers
- **Minkowski Spacetime Diagram**: Live visualization showing worldlines and simultaneity
- **Frame Toggle**: Switch between ground frame and train frame to see length contraction from both perspectives
- **Velocity Control**: Adjust v/c from 0 to 0.95
- **Measurement Tool**: Visualize which endpoints are simultaneous in each frame

## Controls

| Key | Action |
|-----|--------|
| `G` | Switch to Ground Frame |
| `T` | Switch to Train Frame |
| `M` | Toggle Measurement Mode |
| `R` | Reset Simulation |
| `Space` | Pause/Play |
| `↑/↓` | Increase/Decrease Velocity |

## Physics

### Lorentz Factor
```
γ = 1 / √(1 - v²/c²)
```

### Length Contraction
```
L = L₀ / γ
```
Where L₀ is the proper length (rest frame) and L is the observed length.

### Simultaneity
In the ground frame, events at the same time `t` are simultaneous.
In the train frame (moving at velocity v), events at the same `t' = γ(t - vx/c²)` are simultaneous.

This is why the simultaneity line tilts in the Minkowski diagram when you switch frames!

## Development

### Prerequisites
- Node.js 18+
- npm

### Setup
```bash
npm install
npm run dev
```

### Build
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Deployment

### Vercel (Recommended)
1. Connect your GitHub repo to Vercel
2. It will auto-detect Vite and deploy

### GitHub Pages
1. Run `npm run build`
2. Deploy the `dist/` folder to GitHub Pages

### Manual
The `dist/` folder contains static files that can be hosted anywhere.

## Technology Stack

- **Pure WebGL** - No Three.js or other 3D libraries
- **Custom Matrix Math** - All transformations implemented from scratch
- **TypeScript** - Type-safe physics calculations
- **Vite** - Fast development and optimized builds
- **Canvas 2D** - Minkowski diagram rendering

## Project Structure

```
src/
├── main.ts           # Entry point, UI controls
├── math/             # Matrix and vector operations
├── physics/          # Lorentz transformations
├── webgl/            # Pure WebGL rendering
├── scene/            # Train and platform objects
├── diagram/          # Minkowski diagram
└── state/            # Simulation state
```

## License

MIT
