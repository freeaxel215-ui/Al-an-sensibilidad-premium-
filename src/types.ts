/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Sensitivity {
  id: string;
  name: string;
  date: string;
  general: number;
  redDot: number;
  scope2x: number;
  scope4x: number;
  sniper: number;
  freeLook: number;
  dpi: number;
  buttonSize: number;
  suppressor: string; // e.g. "90% - Activado", "80% - Desactivado"
  pointerSpeed: number; // e.g. 1 to 10
  lab: 'precision' | 'equilibrado' | 'velocidad' | 'experimental';
  favorite: boolean;
  device?: string; // e.g. "Samsung S23 Ultra"
  category?: 'baja' | 'media' | 'alta';
}

export interface User {
  name: string;
  uniqueId: string;
  coins: number;
  level: number;
  experience: number;
  xpToNextLevel: number;
  sensitivitiesCount: number;
  avatarUrl: string;
  isSuspended: boolean;
  deviceSelected?: string; // currently selected device
  email?: string;
  password?: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  reward: number;
  progress: number;
  target: number;
  completed: boolean;
  claimed: boolean;
  type: 'generate' | 'lab' | 'share' | 'level';
}

export interface Event {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'admin';
  duration: string;
  active: boolean;
  rewardCoins: number;
  startDate?: string;
  endDate?: string;
}

export interface SimulatedUser {
  id: string;
  name: string;
  device: string;
  status: 'online' | 'offline';
  activity: string;
  avatarColor: string;
  coins: number;
  level: number;
  experience: number;
  isSuspended: boolean;
  avatarUrl?: string;
  activityHistory?: string[];
}

export interface AdminStats {
  registeredUsers: number;
  activeUsers: number;
  sensitivitiesGenerated: number;
  coinsIssued: number;
  coinsSpent: number;
  mostUsedLab: string;
  mostUsedDevice: string;
}

export interface DeviceBrand {
  id: string;
  name: string;
  models: string[];
}

export interface GenCategory {
  id: 'baja' | 'media' | 'alta';
  name: string;
  minVal: number;
  maxVal: number;
  probability: number;
  cost: number;
  active: boolean;
}

export interface AdminLabConfig {
  id: 'precision' | 'equilibrado' | 'velocidad' | 'experimental';
  name: string;
  active: boolean;
  cost: number;
  minDpi: number;
  maxDpi: number;
}

export interface AdminSettings {
  sensitivityCost: number;
  announcement: string;
  multiplier: number;
  stats: AdminStats;
  suspendedIds: string[];
  adminPin: string;
  brands: DeviceBrand[];
  categories: {
    baja: GenCategory;
    media: GenCategory;
    alta: GenCategory;
  };
  labs: {
    precision: AdminLabConfig;
    equilibrado: AdminLabConfig;
    velocidad: AdminLabConfig;
    experimental: AdminLabConfig;
  };
  events: Event[];
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'coins';
}
