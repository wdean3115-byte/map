export interface Player {
  id: number;
  name?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  animFrame: number;
  facingRight: boolean;
  color: string;
  dead: boolean;
}

export interface Platform {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DangerButton {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface KeyItem {
  x: number;
  y: number;
  width: number;
  height: number;
  collected: boolean;
}

export interface Door {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PushBox {
  x: number;
  y: number;
  width: number;
  height: number;
}