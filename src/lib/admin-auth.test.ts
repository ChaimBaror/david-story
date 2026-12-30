import { afterEach, describe, expect, it } from "vitest";
import {
  adminConfigured,
  checkAdminPassword,
  createAdminSession,
  isValidAdminSession,
} from "./admin-auth";

const original = process.env.ADMIN_PASSWORD;

afterEach(() => {
  if (original === undefined) delete process.env.ADMIN_PASSWORD;
  else process.env.ADMIN_PASSWORD = original;
});

describe("admin auth", () => {
  it("is unconfigured without ADMIN_PASSWORD and rejects everything", () => {
    delete process.env.ADMIN_PASSWORD;
    expect(adminConfigured()).toBe(false);
    expect(checkAdminPassword("anything")).toBe(false);
    expect(isValidAdminSession(createAdminSession())).toBe(false);
  });

  it("accepts only the configured password", () => {
    process.env.ADMIN_PASSWORD = "s3cret-test";
    expect(adminConfigured()).toBe(true);
    expect(checkAdminPassword("s3cret-test")).toBe(true);
    expect(checkAdminPassword("wrong")).toBe(false);
    expect(checkAdminPassword("")).toBe(false);
    expect(checkAdminPassword(undefined)).toBe(false);
  });

  it("session cookie validates, tampering and rotation invalidate it", () => {
    process.env.ADMIN_PASSWORD = "s3cret-test";
    const session = createAdminSession();
    expect(isValidAdminSession(session)).toBe(true);
    expect(isValidAdminSession(`${session}x`)).toBe(false);
    expect(isValidAdminSession("garbage")).toBe(false);
    expect(isValidAdminSession(undefined)).toBe(false);
    process.env.ADMIN_PASSWORD = "rotated";
    expect(isValidAdminSession(session)).toBe(false);
  });
});
