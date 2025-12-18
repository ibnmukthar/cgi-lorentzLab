/**
 * Minkowski spacetime diagram renderer (2D Canvas)
 */

import { SimulationState } from '../state/simulation';
import { contractedLength } from '../physics/lorentz';

export class MinkowskiDiagram {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  // Coordinate system
  private scale: number = 15; // pixels per unit
  private originX: number = 0;
  private originY: number = 0;

  // Visible range
  private xRange = { min: -15, max: 25 };
  private tRange = { min: -5, max: 20 };

  // Colors
  private colors = {
    background: '#1a1a2e',
    axes: '#666666',
    lightCone: '#ffd93d',
    trainWorldline: '#ff6b6b',
    platformWorldline: '#4ecdc4',
    simultaneityGround: 'rgba(255, 255, 255, 0.6)',
    simultaneityTrain: 'rgba(255, 217, 61, 0.6)',
    nowMarker: '#ffffff',
    primedAxes: '#ff9f43' // Orange for primed axes
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not get 2D context');
    }
    this.ctx = ctx;
  }

  /**
   * Handle resize
   */
  resize(width: number, height: number): void {
    this.originX = width * 0.35;
    this.originY = height * 0.7;

    // Adjust scale based on canvas size
    this.scale = Math.min(width, height) / 30;
  }

  /**
   * Convert spacetime coordinates to canvas coordinates
   */
  private toCanvas(x: number, t: number): { x: number; y: number } {
    return {
      x: this.originX + x * this.scale,
      y: this.originY - t * this.scale // y increases downward in canvas
    };
  }

  /**
   * Draw a line between two spacetime points
   */
  private drawLine(x1: number, t1: number, x2: number, t2: number, color: string, width: number = 1): void {
    const p1 = this.toCanvas(x1, t1);
    const p2 = this.toCanvas(x2, t2);

    this.ctx.beginPath();
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = width;
    this.ctx.moveTo(p1.x, p1.y);
    this.ctx.lineTo(p2.x, p2.y);
    this.ctx.stroke();
  }

  /**
   * Draw a point at spacetime coordinates
   */
  private drawPoint(x: number, t: number, color: string, radius: number = 4): void {
    const p = this.toCanvas(x, t);

    this.ctx.beginPath();
    this.ctx.fillStyle = color;
    this.ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    this.ctx.fill();
  }

  /**
   * Draw axes
   */
  private drawAxes(): void {
    const ctx = this.ctx;

    // X axis
    this.drawLine(this.xRange.min, 0, this.xRange.max, 0, this.colors.axes, 1);

    // ct axis (time axis)
    this.drawLine(0, this.tRange.min, 0, this.tRange.max, this.colors.axes, 1);

    // Axis labels
    ctx.fillStyle = '#888888';
    ctx.font = '12px monospace';

    const xEnd = this.toCanvas(this.xRange.max - 1, 0);
    ctx.fillText('x', xEnd.x, xEnd.y + 15);

    const tEnd = this.toCanvas(0, this.tRange.max - 1);
    ctx.fillText('ct', tEnd.x + 8, tEnd.y);

    // Tick marks
    ctx.fillStyle = '#666666';
    for (let x = -10; x <= 20; x += 5) {
      if (x !== 0) {
        this.drawLine(x, -0.2, x, 0.2, this.colors.axes, 1);
        const p = this.toCanvas(x, 0);
        ctx.fillText(x.toString(), p.x - 6, p.y + 15);
      }
    }

    for (let t = 0; t <= 15; t += 5) {
      if (t !== 0) {
        this.drawLine(-0.2, t, 0.2, t, this.colors.axes, 1);
        const p = this.toCanvas(0, t);
        ctx.fillText(t.toString(), p.x - 20, p.y + 4);
      }
    }
  }

  /**
   * Draw primed axes (x', ct') for the train's reference frame
   * x' axis has slope v (tilted up from x-axis)
   * ct' axis has slope 1/v (tilted right from ct-axis)
   * These axes are symmetric about the light cone (45° line)
   */
  private drawPrimedAxes(state: SimulationState): void {
    const v = state.velocity;
    if (v === 0) return; // No tilted axes when stationary

    const ctx = this.ctx;

    // x' axis: slope = v in x-ct space
    // Line from negative to positive x, tilted upward
    const x1 = this.xRange.min;
    const x2 = this.xRange.max;
    const t1_xprime = v * x1; // t = v * x for x' axis
    const t2_xprime = v * x2;

    // ct' axis: slope = 1/v in x-ct space
    // Line going upward, tilted to the right
    const t1_ctprime = this.tRange.min;
    const t2_ctprime = this.tRange.max;
    const x1_ctprime = v * t1_ctprime; // x = v * t for ct' axis
    const x2_ctprime = v * t2_ctprime;

    // Draw x' axis
    ctx.setLineDash([6, 4]);
    this.drawLine(x1, t1_xprime, x2, t2_xprime, this.colors.primedAxes, 2);

    // Draw ct' axis
    this.drawLine(x1_ctprime, t1_ctprime, x2_ctprime, t2_ctprime, this.colors.primedAxes, 2);
    ctx.setLineDash([]);

    // Axis labels for primed coordinates
    ctx.fillStyle = this.colors.primedAxes;
    ctx.font = 'bold 12px monospace';

    // x' label
    const xPrimeEnd = this.toCanvas(this.xRange.max - 2, v * (this.xRange.max - 2));
    ctx.fillText("x'", xPrimeEnd.x + 5, xPrimeEnd.y - 5);

    // ct' label
    const ctPrimeEnd = this.toCanvas(v * (this.tRange.max - 2), this.tRange.max - 2);
    ctx.fillText("ct'", ctPrimeEnd.x + 8, ctPrimeEnd.y);

    // Draw tick marks on primed axes
    ctx.font = '10px monospace';
    const tickLength = 0.3;

    // Calculate angle of x' axis for perpendicular ticks
    const angle = Math.atan(v);

    // Ticks on x' axis (every 5 units in the primed coordinate system)
    for (let xp = 5; xp <= 15; xp += 5) {
      // Position on x' axis in unprimed coordinates (using Lorentz contraction)
      // x' = γ(x - vt), at t'=0: x' = γx when t=vx
      const gamma = 1 / Math.sqrt(1 - v * v);
      const xUnprimed = xp / gamma;
      const tUnprimed = v * xUnprimed;

      // Draw short tick perpendicular to x' axis
      const dx = -Math.sin(angle) * tickLength;
      const dt = Math.cos(angle) * tickLength;
      this.drawLine(
        xUnprimed - dx, tUnprimed - dt,
        xUnprimed + dx, tUnprimed + dt,
        this.colors.primedAxes, 1
      );
    }

    // Ticks on ct' axis (every 5 units in the primed coordinate system)
    for (let tp = 5; tp <= 15; tp += 5) {
      // Position on ct' axis in unprimed coordinates
      const gamma = 1 / Math.sqrt(1 - v * v);
      const tUnprimed = tp / gamma;
      const xUnprimed = v * tUnprimed;

      // Draw short tick perpendicular to ct' axis
      const angleCtPrime = Math.atan(1 / v);
      const dx = -Math.sin(angleCtPrime) * tickLength;
      const dt = Math.cos(angleCtPrime) * tickLength;
      this.drawLine(
        xUnprimed - dx, tUnprimed - dt,
        xUnprimed + dx, tUnprimed + dt,
        this.colors.primedAxes, 1
      );
    }
  }

  /**
   * Draw light cone from origin
   */
  private drawLightCone(): void {
    // Future light cone
    this.drawLine(0, 0, this.tRange.max, this.tRange.max, this.colors.lightCone, 1);
    this.drawLine(0, 0, -this.tRange.max, this.tRange.max, this.colors.lightCone, 1);

    // Past light cone (lighter)
    this.ctx.globalAlpha = 0.3;
    this.drawLine(0, 0, -this.tRange.min, this.tRange.min, this.colors.lightCone, 1);
    this.drawLine(0, 0, this.tRange.min, this.tRange.min, this.colors.lightCone, 1);
    this.ctx.globalAlpha = 1;
  }

  /**
   * Draw platform observer worldlines (vertical lines at fixed x)
   */
  private drawPlatformWorldlines(): void {
    // Draw a few observer worldlines at fixed positions
    const positions = [-5, 0, 5, 10, 15];

    for (const x of positions) {
      this.drawLine(x, this.tRange.min, x, this.tRange.max, this.colors.platformWorldline, 1);
    }
  }

  /**
   * Draw train worldlines (front and back)
   */
  private drawTrainWorldlines(state: SimulationState): void {
    const v = state.velocity;
    const properLength = state.trainProperLength;
    const backX0 = state.trainStartX;
    const frontX0 = backX0 + contractedLength(properLength, v);

    if (v === 0) {
      // Stationary train - vertical worldlines
      this.drawLine(backX0, this.tRange.min, backX0, this.tRange.max, this.colors.trainWorldline, 2);
      this.drawLine(frontX0, this.tRange.min, frontX0, this.tRange.max, this.colors.trainWorldline, 2);
    } else {
      // Moving train - diagonal worldlines (slope = 1/v in x-ct diagram)
      // At t, position is x = x0 + v*t, so x - v*t = x0

      // Back worldline
      const backT1 = this.tRange.min;
      const backT2 = this.tRange.max;
      const backX1 = backX0 + v * backT1;
      const backX2 = backX0 + v * backT2;
      this.drawLine(backX1, backT1, backX2, backT2, this.colors.trainWorldline, 2);

      // Front worldline (offset by contracted length)
      const frontX1 = frontX0 + v * backT1;
      const frontX2 = frontX0 + v * backT2;
      this.drawLine(frontX1, backT1, frontX2, backT2, this.colors.trainWorldline, 2);
    }
  }

  /**
   * Draw line of simultaneity for current frame
   */
  private drawSimultaneityLine(state: SimulationState): void {
    const t = state.time;
    const v = state.velocity;
    const backX = state.trainBackPosition;

    if (state.frame === 'ground') {
      // Horizontal line at current t
      this.drawLine(this.xRange.min, t, this.xRange.max, t, this.colors.simultaneityGround, 2);
    } else {
      // Tilted line for train frame
      // Line of constant t' through current train back position
      // t' = gamma * (t - v*x) = constant
      // => t = v*x + constant
      // At (backX, t): constant = t - v*backX
      const c = t - v * backX;

      const x1 = this.xRange.min;
      const x2 = this.xRange.max;
      const t1 = v * x1 + c;
      const t2 = v * x2 + c;

      this.drawLine(x1, t1, x2, t2, this.colors.simultaneityTrain, 2);
    }
  }

  /**
   * Mark current "now" events
   */
  private drawNowMarkers(state: SimulationState): void {
    const t = state.time;
    const backX = state.trainBackPosition;
    const frontX = state.trainFrontPosition;

    // Mark train back and front at current time
    this.drawPoint(backX, t, this.colors.nowMarker, 5);
    this.drawPoint(frontX, t, this.colors.nowMarker, 5);
  }

  /**
   * Draw legend
   */
  private drawLegend(state: SimulationState): void {
    const ctx = this.ctx;
    const x = 10;
    let y = 20;
    const lineHeight = 16;

    ctx.font = '10px monospace';

    // Light cone
    ctx.fillStyle = this.colors.lightCone;
    ctx.fillRect(x, y - 6, 12, 2);
    ctx.fillText('Light cone (c=1)', x + 16, y);
    y += lineHeight;

    // Platform
    ctx.fillStyle = this.colors.platformWorldline;
    ctx.fillRect(x, y - 6, 12, 2);
    ctx.fillText('Platform observers', x + 16, y);
    y += lineHeight;

    // Train
    ctx.fillStyle = this.colors.trainWorldline;
    ctx.fillRect(x, y - 6, 12, 2);
    ctx.fillText('Train worldlines', x + 16, y);
    y += lineHeight;

    // Primed axes (only show when v > 0)
    if (state.velocity > 0) {
      ctx.fillStyle = this.colors.primedAxes;
      ctx.setLineDash([4, 2]);
      ctx.strokeStyle = this.colors.primedAxes;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x + 12, y - 6);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText("x', ct' axes (train)", x + 16, y);
      y += lineHeight;
    }

    // Simultaneity
    ctx.fillStyle = '#aaaaaa';
    ctx.fillText('━ Simultaneity', x, y);
  }

  /**
   * Draw measurement markers and length comparison
   */
  private drawMeasurement(state: SimulationState): void {
    if (!state.measureMode) return;

    const ctx = this.ctx;
    const t = state.time;
    const backX = state.trainBackPosition;
    const frontX = state.trainFrontPosition;

    // Draw measurement events as prominent dots on the worldlines
    // These are the simultaneous measurement events in the ground frame
    this.drawPoint(backX, t, '#ffff00', 8);  // Back measurement event
    this.drawPoint(frontX, t, '#ffff00', 8); // Front measurement event

    // Draw rings around the dots for emphasis
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 2;
    const backP = this.toCanvas(backX, t);
    const frontP = this.toCanvas(frontX, t);
    ctx.beginPath();
    ctx.arc(backP.x, backP.y, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(frontP.x, frontP.y, 12, 0, Math.PI * 2);
    ctx.stroke();

    // Draw horizontal line connecting the events (line of simultaneity)
    this.drawLine(backX, t, frontX, t, '#ffff00', 3);

    // Draw measurement bracket with arrow ends
    const bracketY = t + 0.8;
    this.drawLine(backX, bracketY, frontX, bracketY, '#ffff00', 2);

    // Draw vertical lines from events to bracket
    ctx.setLineDash([3, 3]);
    this.drawLine(backX, t, backX, bracketY, '#ffff00', 1);
    this.drawLine(frontX, t, frontX, bracketY, '#ffff00', 1);
    ctx.setLineDash([]);

    // Draw measurement label
    const midX = (backX + frontX) / 2;
    const p = this.toCanvas(midX, bracketY + 1.2);
    ctx.fillStyle = '#ffff00';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`L = ${state.observedTrainLength.toFixed(1)} m`, p.x, p.y);

    // Add "simultaneous in ground frame" annotation
    const annotP = this.toCanvas(midX, t - 1.5);
    ctx.font = '10px monospace';
    ctx.fillText('Simultaneous measurement', annotP.x, annotP.y);
    ctx.fillText('(ground frame)', annotP.x, annotP.y + 12);
    ctx.textAlign = 'left';
  }

  /**
   * Draw frame indicator
   */
  private drawFrameIndicator(state: SimulationState): void {
    const ctx = this.ctx;
    const { width } = this.canvas;

    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'right';

    if (state.frame === 'ground') {
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Ground Frame (S)', width - 10, 20);
    } else {
      ctx.fillStyle = this.colors.lightCone;
      ctx.fillText("Train Frame (S')", width - 10, 20);
    }

    ctx.textAlign = 'left';
  }

  /**
   * Main render function
   */
  render(state: SimulationState): void {
    const ctx = this.ctx;
    const { width, height } = this.canvas;

    // Clear background
    ctx.fillStyle = this.colors.background;
    ctx.fillRect(0, 0, width, height);

    // Draw diagram elements
    this.drawLightCone();
    this.drawAxes();
    this.drawPrimedAxes(state);  // Draw train's coordinate axes
    this.drawPlatformWorldlines();
    this.drawTrainWorldlines(state);
    this.drawSimultaneityLine(state);
    this.drawNowMarkers(state);
    this.drawMeasurement(state);
    this.drawLegend(state);
    this.drawFrameIndicator(state);
  }
}
