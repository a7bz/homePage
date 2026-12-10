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
    /** APlayer 运行时选项；按钮点击会直接改这里，偏好同步时要用它判断。 */
    options: {
      loop: NonNullable<APlayerOptions["loop"]>;
      order: NonNullable<APlayerOptions["order"]>;
      volume: number;
    };
    play(): void;
    pause(): void;
    /** 不传参数时读取当前音量，传 0~1 时设置。 */
    volume(value?: number): number;
    toggle(): void;
    destroy(): void;
    on(event: string, handler: (...args: unknown[]) => void): void;
  }
}
