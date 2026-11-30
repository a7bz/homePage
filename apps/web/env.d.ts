/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string;
  readonly VITE_SITE_NAME?: string;
  readonly VITE_SITE_NAME_EN?: string;
  readonly VITE_SITE_AUTHOR?: string;
  readonly VITE_SITE_AUTHOR_EN?: string;
  readonly VITE_SITE_DESC?: string;
  readonly VITE_SITE_DESC_EN?: string;
  readonly VITE_AVATAR?: string;
  readonly VITE_COVER?: string;
  readonly VITE_FAVICON?: string;
  readonly VITE_LOCATION?: string;
  readonly VITE_LOCATION_EN?: string;
  readonly VITE_LATITUDE?: string;
  readonly VITE_LONGITUDE?: string;
  readonly VITE_WEATHER_SOURCE?: string;
  readonly VITE_MUSIC_ENABLED?: string;
  readonly VITE_MUSIC_AUTOPLAY?: string;
  readonly VITE_MUSIC_VOLUME?: string;
  readonly VITE_MUSIC_TRACKS?: string;
  readonly VITE_TYPING?: string;
  readonly VITE_TYPING_EN?: string;
  readonly VITE_ICP?: string;
  readonly VITE_ICP_URL?: string;
  readonly VITE_POLICE?: string;
  readonly VITE_POLICE_URL?: string;
  readonly VITE_FOOTER_TEXT?: string;
  readonly VITE_FOOTER_TEXT_EN?: string;
  readonly VITE_SITE_START?: string;
  readonly VITE_GITHUB_USERNAME?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<{}, {}, any>;
  export default component;
}
