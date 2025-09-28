export enum PhotosetExpanderState {
  IDLE,
  BASE_UPLOADED,
  SCENE_LOCKED,
  PLANNED,
  GENERATING,
  PREVIEW,
}

// FIX: Add missing enums and interfaces for PhotoRoomStudio.
export enum AppState {
    IDLE,
    SUBJECT_UPLOADED,
    STYLE_READY,
    PREVIEW,
    ERROR,
}

export enum StyleSourceTab {
    UPLOAD,
    PROMPT,
}

export interface LockOptions {
    face: boolean;
    body: boolean;
    clothing: boolean;
    objects: boolean;
}

export interface StyleSummary {
    palette: string[];
    lighting: string;
    mood: string;
    dof: string;
    texture: string;
    composition: string;
}
