/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Petal {
  id: string;
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  scaleX: number;
  color: string;
  type: 'lily_petal' | 'heart' | 'sparkle' | 'star';
}

export interface Sparkle {
  id: string;
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  color: string;
  opacity: number;
  scale: number;
  emoji?: string;
}

export interface WaterDrop {
  id: string;
  x: number;
  y: number;
  speedY: number;
  speedX: number;
  size: number;
  opacity: number;
}

export interface WrappingColor {
  id: string;
  name: string;
  primary: string; // Tailwind hex color
  secondary: string;
  ribbon: string;
  text: string;
}

export interface MessageQuote {
  text: string;
  author: string;
}
