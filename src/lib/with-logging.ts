import { NextResponse } from "next/server";
import { logger } from "@/lib/logger";

export type RouteHandler<
  TRequest extends Request = Request,
  TContext = unknown,
> = (request: TRequest, context: TContext) => Promise<Response> | Response;

function getShortStack(err: unknown): string | undefined {
  if (!(err instanceof Error) || !err.stack) return undefined;
  return err.stack.split("\n").slice(0, 4).join(" | ");
}

export function withLogging<
  TRequest extends Request = Request,
  TContext = unknown,
>(
  handler: RouteHandler<TRequest, TContext>,
  routeName: string
): RouteHandler<TRequest, TContext> {
  return async (request: TRequest, context: TContext): Promise<Response> => {
    const routeLogger = logger.child({ route: routeName });
    const method = request.method;
    const startTime = Date.now();

    routeLogger.info("request diterima", { method });

    try {
      const response = await handler(request, context);
      const durationMs = Date.now() - startTime;

      routeLogger.info("request selesai", {
        method,
        status: response.status,
        durationMs,
      });

      return response;
    } catch (err: unknown) {
      const durationMs = Date.now() - startTime;
      const errorMessage = err instanceof Error ? err.message : String(err);
      const stack = getShortStack(err);

      routeLogger.error("terjadi kesalahan pada server", {
        method,
        status: 500,
        durationMs,
        error: errorMessage,
        ...(stack ? { stack } : {}),
      });

      return NextResponse.json(
        { error: "Terjadi kesalahan pada server" },
        { status: 500 }
      );
    }
  };
}
