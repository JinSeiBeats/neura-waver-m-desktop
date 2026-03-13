import { spawn } from 'node:child_process';
import type { JobPhase } from './types.js';

const PHASE_TIMEOUTS: Record<JobPhase, number> = {
  plan: 30 * 60_000,
  design: 30 * 60_000,
  implement: 120 * 60_000,
  'deploy-fix': 60 * 60_000,
  improvement_scan: 30 * 60_000,
};

export interface ClaudeRunnerOptions {
  cwd: string;
  phase: JobPhase;
  prompt: string;
  systemPrompt?: string;
  signal?: AbortSignal;
  onProgress?: (event: { type: string; content: string }) => void;
}

export interface ClaudeResult {
  output: string;
  inputTokens: number;
  outputTokens: number;
  durationMs: number;
}

export async function runClaude(options: ClaudeRunnerOptions): Promise<ClaudeResult> {
  const { cwd, phase, prompt, systemPrompt, signal, onProgress } = options;
  const timeout = PHASE_TIMEOUTS[phase] || 60 * 60_000;

  const args = ['--output-format', 'stream-json', '--verbose'];
  if (systemPrompt) {
    args.push('--system-prompt', systemPrompt);
  }
  args.push('--prompt', prompt);

  const startTime = Date.now();
  let output = '';
  let inputTokens = 0;
  let outputTokens = 0;

  return new Promise<ClaudeResult>((resolve, reject) => {
    const proc = spawn('claude', args, {
      cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
      signal,
    });

    const timer = setTimeout(() => {
      proc.kill('SIGTERM');
      reject(new Error(`Claude timed out after ${timeout / 60_000} minutes for phase ${phase}`));
    }, timeout);

    proc.stdout.on('data', (data: Buffer) => {
      const lines = data.toString().split('\n').filter(Boolean);
      for (const line of lines) {
        try {
          const event = JSON.parse(line);
          if (event.type === 'assistant' && event.message?.content) {
            for (const block of event.message.content) {
              if (block.type === 'text') {
                output += block.text;
                onProgress?.({ type: 'text', content: block.text });
              }
            }
          }
          if (event.type === 'result') {
            inputTokens = event.input_tokens || 0;
            outputTokens = event.output_tokens || 0;
          }
        } catch {
          // Not JSON, append raw
          output += line;
        }
      }
    });

    proc.stderr.on('data', (data: Buffer) => {
      onProgress?.({ type: 'stderr', content: data.toString() });
    });

    proc.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0 || output.length > 0) {
        resolve({ output, inputTokens, outputTokens, durationMs: Date.now() - startTime });
      } else {
        reject(new Error(`Claude process exited with code ${code}`));
      }
    });

    proc.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}
