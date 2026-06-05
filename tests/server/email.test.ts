import { describe, expect, it } from "vitest";
import { verifyEmailConnection } from "../../server/_core/email";

describe("SMTP Configuration", () => {
  it("should verify SMTP connection with provided credentials", async () => {
    const isValid = await verifyEmailConnection();
    
    expect(isValid).toBe(true);
  }, 30000); // 30 second timeout for SMTP connection
});
