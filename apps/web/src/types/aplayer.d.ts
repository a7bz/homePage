declare module "aplayer" {
  export interface APlayerAudio {
    name?: string;
    artist?: string;
    url: string;
    cover?: string;
    lrc?: string;
    theme?: string;
  }

  export interface APlayerOptions {
    container: HTMLElement;
    audio: APlayerAudio[];
    autoplay?: boolean;
    volume?: number;
    loop?: "all" | "one" | "none";
    theme?: string;
    listFolded?: boolean;
    listMaxHeight?: string;
    preload?: "none" | "metadata" | "auto";
    order?: "list" | "random";
    fixed?: boolean;
    mini?: boolean;
    mutex?: boolean;
  }

  export default class APlayer {
    constructor(options: APlayerOptions);
    play(): void;
    pause(): void;
    destroy(): void;
    on(event: string, handler: (...args: unknown[]) => void): void;
  }
}
