import { WebGLRenderer } from './webgl/renderer';
import { MinkowskiDiagram } from './diagram/minkowski';
import { SimulationState } from './state/simulation';
import { createTrain } from './scene/train';
import { createPlatform } from './scene/platform';

// Get DOM elements
const webglCanvas = document.getElementById('webgl-canvas') as HTMLCanvasElement;
const minkowskiCanvas = document.getElementById('minkowski-canvas') as HTMLCanvasElement;
const velocitySlider = document.getElementById('velocity-slider') as HTMLInputElement;
const velocityValue = document.getElementById('velocity-value') as HTMLSpanElement;
const gammaValue = document.getElementById('gamma-value') as HTMLSpanElement;
const properLength = document.getElementById('proper-length') as HTMLSpanElement;
const observedLength = document.getElementById('observed-length') as HTMLSpanElement;
const btnGround = document.getElementById('btn-ground') as HTMLButtonElement;
const btnTrain = document.getElementById('btn-train') as HTMLButtonElement;
const btnMeasure = document.getElementById('btn-measure') as HTMLButtonElement;
const btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
const pausedIndicator = document.getElementById('paused-indicator') as HTMLDivElement;

// Initialize state
const state = new SimulationState();

// Initialize renderers
const renderer = new WebGLRenderer(webglCanvas);
const diagram = new MinkowskiDiagram(minkowskiCanvas);

// Create scene objects
const train = createTrain(renderer, state.trainProperLength);
const platform = createPlatform(renderer);

// UI update function
function updateUI(): void {
  velocityValue.textContent = state.velocity.toFixed(2);
  gammaValue.textContent = state.gamma.toFixed(2);
  properLength.textContent = state.trainProperLength.toFixed(1);
  observedLength.textContent = state.observedTrainLength.toFixed(1);
}

// Event listeners
velocitySlider.addEventListener('input', () => {
  state.velocity = parseFloat(velocitySlider.value);
  updateUI();
});

btnGround.addEventListener('click', () => {
  state.frame = 'ground';
  btnGround.classList.add('active');
  btnTrain.classList.remove('active');
  updateUI();
});

btnTrain.addEventListener('click', () => {
  state.frame = 'train';
  btnTrain.classList.add('active');
  btnGround.classList.remove('active');
  updateUI();
});

btnMeasure.addEventListener('click', () => {
  state.measureMode = !state.measureMode;
  btnMeasure.classList.toggle('active', state.measureMode);
});

btnReset.addEventListener('click', () => {
  state.reset();
  velocitySlider.value = '0';
  btnGround.classList.add('active');
  btnTrain.classList.remove('active');
  btnMeasure.classList.remove('active');
  updateUI();
});

// Keyboard shortcuts for presentation
document.addEventListener('keydown', (e) => {
  switch (e.key.toLowerCase()) {
    case 'g':
      // Ground frame
      btnGround.click();
      break;
    case 't':
      // Train frame
      btnTrain.click();
      break;
    case 'm':
      // Toggle measure mode
      btnMeasure.click();
      break;
    case 'r':
      // Reset
      btnReset.click();
      break;
    case ' ':
      // Pause/play
      e.preventDefault();
      state.paused = !state.paused;
      pausedIndicator.classList.toggle('visible', state.paused);
      break;
    case 'arrowup':
      // Increase velocity
      e.preventDefault();
      state.velocity = Math.min(0.95, state.velocity + 0.05);
      velocitySlider.value = state.velocity.toString();
      updateUI();
      break;
    case 'arrowdown':
      // Decrease velocity
      e.preventDefault();
      state.velocity = Math.max(0, state.velocity - 0.05);
      velocitySlider.value = state.velocity.toString();
      updateUI();
      break;
  }
});

// Animation loop
let lastTime = 0;

function animate(time: number): void {
  const dt = (time - lastTime) / 1000;
  lastTime = time;

  // Update simulation
  state.tick(dt);

  // Update train position and scale
  train.update(state);

  // Update platform
  platform.update(state);

  // Render 3D scene
  renderer.clear();

  // Render platform (background)
  for (const drawData of platform.getDrawData()) {
    renderer.render(drawData);
  }

  // Render train (foreground)
  for (const drawData of train.getDrawData()) {
    renderer.render(drawData);
  }

  // Render Minkowski diagram
  diagram.render(state);

  requestAnimationFrame(animate);
}

// Handle canvas resize
function handleResize(): void {
  const sceneContainer = document.getElementById('scene-container')!;
  const diagramContainer = document.getElementById('diagram-container')!;

  webglCanvas.width = sceneContainer.clientWidth;
  webglCanvas.height = sceneContainer.clientHeight;
  renderer.resize(webglCanvas.width, webglCanvas.height);

  minkowskiCanvas.width = diagramContainer.clientWidth;
  minkowskiCanvas.height = diagramContainer.clientHeight;
  diagram.resize(minkowskiCanvas.width, minkowskiCanvas.height);
}

window.addEventListener('resize', handleResize);

// Initialize
handleResize();
updateUI();
requestAnimationFrame(animate);
