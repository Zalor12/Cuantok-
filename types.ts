
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import * as THREE from 'three';

export interface VideoItem {
  id: string;
  url: string;
  creator: string;
  description: string;
  likes: number;
  comments: number;
  isAiGenerated?: boolean;
}

export interface UserWallet {
  balance: number;
  history: Transaction[];
  inviteCode: string;
  totalInvites: number;
  referrals: ReferralUser[];
  lastCheckIn?: number;
  tasks?: DailyTask[];
}

export interface DailyTask {
  id: string;
  title: string;
  reward: number;
  progress: number;
  target: number;
  isCompleted: boolean;
  type: 'watch' | 'share' | 'create';
}

export interface ReferralUser {
  id: string;
  username: string;
  joinedAt: number;
  bonus: number;
}

export interface Transaction {
  id: string;
  amount: number;
  type: 'watch' | 'create' | 'bonus' | 'affiliate' | 'withdraw' | 'checkin' | 'task';
  timestamp: number;
  description: string;
  status: 'pending' | 'success' | 'failed';
}

export enum AppTab {
  FEED = 'FEED',
  EARN = 'EARN',
  WALLET = 'WALLET'
}

export type WithdrawMethod = 'DANA' | 'GoPay' | 'OVO' | 'BCA' | 'BRI' | 'Mandiri';

/**
 * Voxel Toy Box Types
 */

// App state for the voxel simulation lifecycle
export enum AppState {
  STABLE = 'STABLE',
  DISMANTLING = 'DISMANTLING',
  REBUILDING = 'REBUILDING'
}

// Basic voxel data structure used for generator output and initial loading
export interface VoxelData {
  x: number;
  y: number;
  z: number;
  color: number;
}

// Internal voxel state used during simulation and physics updates
export interface SimulationVoxel {
  id: number;
  x: number;
  y: number;
  z: number;
  color: THREE.Color;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  rvx: number;
  rvy: number;
  rvz: number;
}

// Target information for voxels during the rebuilding phase
export interface RebuildTarget {
  x: number;
  y: number;
  z: number;
  delay: number;
  isRubble?: boolean;
}

// Model structure for saving and loading custom creations
export interface SavedModel {
  name: string;
  data: VoxelData[];
}
