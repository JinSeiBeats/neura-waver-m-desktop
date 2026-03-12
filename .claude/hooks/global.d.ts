/**
 * Ambient type declarations for Claude Code hooks.
 * These hooks run in a Node.js context but don't need the full @types/node package.
 */

declare module "fs" {
  export function existsSync(path: string): boolean;
  export function readFileSync(path: string, encoding: string): string;
  export function writeFileSync(path: string, data: string, encoding?: string): void;
  export function appendFileSync(path: string, data: string): void;
  export function mkdirSync(path: string, options?: { recursive?: boolean }): string | undefined;
}

declare module "path" {
  export function basename(p: string, ext?: string): string;
  export function dirname(p: string): string;
  export function extname(p: string): string;
  export function join(...paths: string[]): string;
  export function resolve(...paths: string[]): string;
  export function normalize(p: string): string;
}

declare module "os" {
  export function homedir(): string;
  export function platform(): string;
  export function tmpdir(): string;
}

declare module "http" {
  export interface IncomingMessage {
    statusCode?: number;
    headers: Record<string, string | string[] | undefined>;
    on(event: string, callback: (data: any) => void): void;
    resume(): void;
    destroy(): void;
  }
  export interface ClientRequest {
    on(event: string, callback: (data: any) => void): void;
    write(data: string): void;
    end(): void;
    destroy(): void;
  }
  export function request(
    options: Record<string, any>,
    callback?: (res: IncomingMessage) => void
  ): ClientRequest;
}

declare module "https" {
  import { IncomingMessage, ClientRequest } from "http";
  export function request(
    options: Record<string, any>,
    callback?: (res: IncomingMessage) => void
  ): ClientRequest;
  export function get(
    options: Record<string, any>,
    callback?: (res: IncomingMessage) => void
  ): ClientRequest;
}

declare module "child_process" {
  export function execSync(command: string, options?: Record<string, any>): Buffer | string;
  export function exec(
    command: string,
    callback?: (error: Error | null, stdout: string, stderr: string) => void
  ): any;
}

declare var process: {
  cwd(): string;
  exit(code?: number): never;
  argv: string[];
  stdin: {
    setEncoding(encoding: string): void;
    on(event: string, callback: (data: string) => void): void;
  };
  stdout: {
    write(data: string): boolean;
  };
  stderr: {
    write(data: string): boolean;
  };
  env: Record<string, string | undefined>;
};

declare var console: {
  log(...args: any[]): void;
  warn(...args: any[]): void;
  error(...args: any[]): void;
};
