import type { RequestHandler } from "express";
import type { Ratelimit } from "@upstash/ratelimit";

export const createRateLimiter = (
  limiter: Ratelimit,
): RequestHandler => {
  return async (req, res, next) => {
    try {
      const identifier = req.ip;

      if (!identifier) {
        res.status(400).json({
          success: false,
          message: "Unable to identify request.",
        });
        return;
      }

      const { success, limit, remaining, reset } =
        await limiter.limit(identifier);

      res.setHeader("X-RateLimit-Limit", limit);
      res.setHeader("X-RateLimit-Remaining", remaining);
      res.setHeader("X-RateLimit-Reset", reset);

      if (!success) {
        res.setHeader("Retry-After", Math.ceil((reset - Date.now()) / 1000));

        res.status(429).json({
            success: false,
            message: "Too many requests. Please try again later.",
            data: null,
        });

        return;
}

      next();
    } catch (error) {
      next(error);
    }
  };
};