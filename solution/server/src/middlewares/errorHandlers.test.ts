import assert from "node:assert/strict";
import test, { mock } from "node:test";
import {
  notFoundHandler,
  ResponseError,
  responseErrorHandler,
  serverErrorHandler,
} from "./errorHandlers";
import config from "../config";

type ResponseDouble = {
  statusCode: number;
  body: unknown;
  status(code: number): ResponseDouble;
  send(payload: unknown): ResponseDouble;
};

function createResponseDouble(): ResponseDouble {
  return {
    statusCode: 200,
    body: null,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    send(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
}

test("errorHandlers", async (t) => {
  t.afterEach(() => {
    mock.restoreAll();
  });

  await t.test("notFoundHandler creates 404 error and passes to next", () => {
    const req = {} as any;
    const res = {} as any;
    const nextSpy = mock.fn();

    notFoundHandler(req, res, nextSpy);

    assert.equal(nextSpy.mock.callCount(), 1);
    const error = nextSpy.mock.calls[0].arguments[0] as ResponseError;
    assert.ok(error instanceof Error);
    assert.equal(error.message, "Not Found");
    assert.equal(error.status, 404);
  });

  await t.test(
    "serverErrorHandler uses error status and sends full error in development",
    () => {
      const originalEnv = config.NODE_ENV;
      (config as any).NODE_ENV = "development";

      const error: ResponseError = new Error("Test error");
      error.status = 403;

      const req = {} as any;
      const res = createResponseDouble();
      const next = mock.fn();

      serverErrorHandler(error, req, res as any, next);

      assert.equal(res.statusCode, 403);
      assert.equal((res.body as any).message, "Test error");
      assert.deepEqual((res.body as any).error, error);

      (config as any).NODE_ENV = originalEnv;
    }
  );

  await t.test(
    "serverErrorHandler defaults to 500 when no status provided",
    () => {
      const originalEnv = config.NODE_ENV;
      (config as any).NODE_ENV = "production";

      const error: ResponseError = new Error("Test error");

      const req = {} as any;
      const res = createResponseDouble();
      const next = mock.fn();

      serverErrorHandler(error, req, res as any, next);

      assert.equal(res.statusCode, 500);
      assert.equal((res.body as any).message, "Test error");

      (config as any).NODE_ENV = originalEnv;
    }
  );

  await t.test(
    "serverErrorHandler hides error details in production",
    () => {
      const originalEnv = config.NODE_ENV;
      (config as any).NODE_ENV = "production";

      const error: ResponseError = new Error("Test error");
      error.status = 500;

      const req = {} as any;
      const res = createResponseDouble();
      const next = mock.fn();

      serverErrorHandler(error, req, res as any, next);

      assert.equal(res.statusCode, 500);
      assert.equal((res.body as any).message, "Test error");
      assert.deepEqual((res.body as any).error, {
        message: "Internal Server Error",
      });

      (config as any).NODE_ENV = originalEnv;
    }
  );

  await t.test(
    "responseErrorHandler sends error message with stack in development",
    () => {
      const originalEnv = config.NODE_ENV;
      (config as any).NODE_ENV = "development";

      const error = new Error("Test error");
      const res = createResponseDouble();

      responseErrorHandler(res as any, error, "Custom message");

      assert.equal(res.statusCode, 500);
      assert.equal((res.body as any).message, "Test error");
      assert.ok((res.body as any).error.includes("Test error"));

      (config as any).NODE_ENV = originalEnv;
    }
  );

  await t.test(
    "responseErrorHandler hides stack trace in production",
    () => {
      const originalEnv = config.NODE_ENV;
      (config as any).NODE_ENV = "production";

      const error = new Error("Test error");
      const res = createResponseDouble();

      responseErrorHandler(res as any, error);

      assert.equal(res.statusCode, 500);
      assert.equal((res.body as any).message, "Test error");
      assert.deepEqual((res.body as any).error, {
        message: "Internal Server Error",
      });

      (config as any).NODE_ENV = originalEnv;
    }
  );

  await t.test("responseErrorHandler handles non-Error objects", () => {
    const originalEnv = config.NODE_ENV;
    (config as any).NODE_ENV = "development";

    const notAnError = "String error";
    const res = createResponseDouble();

    responseErrorHandler(res as any, notAnError);

    assert.equal(res.statusCode, 500);
    assert.equal((res.body as any).message, "Internal Server Error");
    assert.equal((res.body as any).error, null);

    (config as any).NODE_ENV = originalEnv;
  });

  await t.test(
    "responseErrorHandler handles non-Error objects in production",
    () => {
      const originalEnv = config.NODE_ENV;
      (config as any).NODE_ENV = "production";

      const notAnError = { someKey: "someValue" };
      const res = createResponseDouble();

      responseErrorHandler(res as any, notAnError);

      assert.equal(res.statusCode, 500);
      assert.equal((res.body as any).message, "Internal Server Error");
      assert.deepEqual((res.body as any).error, {
        message: "Internal Server Error",
      });

      (config as any).NODE_ENV = originalEnv;
    }
  );
});
