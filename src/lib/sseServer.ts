/**
 * Server-safe SSE helpers. Kept separate from src/lib/sse.ts, which contains
 * the client-side useSSE hook and cannot be imported by route handlers.
 */

export function createSSEResponse(
  stream: ReadableStream<Uint8Array>,
  options: { headers?: Record<string, string> } = {}
): Response {
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      ...options.headers,
    },
  });
}

export function createSSEStream(
  generator: AsyncGenerator<string, void, unknown>
): ReadableStream<Uint8Array> {
  return new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of generator) {
          controller.enqueue(new TextEncoder().encode(chunk));
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
}

export function createSSEMessage(
  type: string,
  data: unknown,
  options: { id?: string; retry?: number } = {}
): string {
  let output = `data: ${JSON.stringify({ type, data, timestamp: Date.now() })}\n\n`;
  if (options.id) output = `id: ${options.id}\n${output}`;
  if (options.retry) output = `retry: ${options.retry}\n${output}`;
  return output;
}
