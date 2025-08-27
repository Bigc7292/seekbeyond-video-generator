export enum GenerationState {
  IDLE,
  GENERATING_AVATARS,
  AVATAR_SELECTION,
  REFINING,
  GENERATING,
  POLLING,
  SUCCESS,
  ERROR,
}

export interface AppStatus {
  state: GenerationState;
  message: string;
}

export interface CustomizationOptions {
  clothing: string;
  hairstyle: string;
}

export enum AppPage {
  LOGIN,
  PROJECT_SELECTION,
  AVATAR_CREATION,
  AVATAR_SELECTION,
  VIDEO_CREATION,
}

export interface ProjectContextFileMeta {
    name: string;
    type: string;
    size: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  url: string;
  contextFilesMeta: ProjectContextFileMeta[];
}

export interface ImagePart {
  inlineData: {
    data: string;
    mimeType: string;
  };
}