/// <reference types="react-scripts" />

declare namespace NodeJS {
  interface ProcessEnv {
    readonly REACT_APP_GEMINI_API_KEY: string;
    readonly REACT_APP_OPENROUTER_API_KEY: string;
  }
}