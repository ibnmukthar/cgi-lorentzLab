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
    nowMarker: '#ffffff'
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
  private drawLegend(): void {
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

    // Draw vertical measurement lines at endpoints
    ctx.setLineDash([4, 4]);

    // Back measurement line
    this.drawLine(backX, 0, backX, t + 2, '#ffff00', 1);

    // Front measurement line
    this.drawLine(frontX, 0, frontX, t + 2, '#ffff00', 1);

    ctx.setLineDash([]);

    // Draw measurement bracket at current time
    const bracketY = t + 0.5;
    this.drawLine(backX, bracketY, frontX, bracketY, '#ffff00', 2);

    // Draw measurement label
    const midX = (backX + frontX) / 2;
    const p = this.toCanvas(midX, bracketY + 1);
    ctx.fillStyle = '#ffff00';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`L = ${state.observedTrainLength.toFixed(1)}`, p.x, p.y);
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
    this.drawPlatformWorldlines();
    this.drawTrainWorldlines(state);
    this.drawSimultaneityLine(state);
    this.drawNowMarkers(state);
    this.drawMeasurement(state);
    this.drawLegend();
    this.drawFrameIndicator(state);
  }
}
