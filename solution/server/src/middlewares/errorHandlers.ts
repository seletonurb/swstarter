import { NextFunction, Request, Response } from "express";
import config from "../config";
import logger from "../logger";

export interface ResponseError extends Error {
  status?: number;
}

export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const err = new Error("Not Found") as ResponseError;
  err.status = 404;
  next(err);
};

export const serverErrorHandler = (
  err: ResponseError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error(err);
  res.status(err.status || 500);
  res.send({
    message: err.message,
    error:
      config.NODE_ENV === "development"
        ? err
        : { message: "Internal Server Error" },
  });
};

export const responseErrorHandler = (
  res: Response,
  err: unknown,
  message?: string
) => {
  logger.error(message || "Server Error: ", err);
  res.status(500);
  res.send({
    message: err instanceof Error ? err.message : "Internal Server Error",
    error:
      config.NODE_ENV === "development"
        ? err instanceof Error
          ? err.stack
          : null
        : { message: "Internal Server Error" },
  });
};
