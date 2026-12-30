import assert from "node:assert/strict";
import { test } from "node:test";
import { signupSchema } from "../features/auth/schema.ts";

const registration = {
    firstName: " Ada ",
    lastName: "",
    email: " Ada@Example.com ",
    tenantName: " Analytics ",
    tenantEmail: "",
    countryCode: "lk",
    website: "",
    password: "a long test password",
    passwordConfirmation: "a long test password",
};

test("registration normalizes personal and workspace details", () => {
    const account = signupSchema.parse(registration);
    assert.equal(account.firstName, "Ada");
    assert.equal(account.lastName, null);
    assert.equal(account.email, "ada@example.com");
    assert.equal(account.tenantName, "Analytics");
    assert.equal(account.countryCode, "LK");
    assert.equal(account.tenantEmail, null);
    assert.equal(account.website, null);
    const workspace = signupSchema.parse({
        ...registration,
        tenantEmail: " Team@Example.com ",
        website: " https://example.com ",
    });
    assert.equal(workspace.tenantEmail, "team@example.com");
    assert.equal(workspace.website, "https://example.com");
});

test("registration rejects invalid values on each step at the correct field", () => {
    const invalid = {
        firstName: "   ",
        lastName: "a".repeat(192),
        email: "invalid",
        tenantName: "   ",
        countryCode: "ZZ",
        tenantEmail: "invalid",
        website: "javascript:alert(1)",
        password: "short",
        passwordConfirmation: "different",
    };
    for (const [key, value] of Object.entries(invalid)) {
        const result = signupSchema.safeParse({ ...registration, [key]: value });
        assert.equal(result.success, false, key);
        assert.ok(result.error.issues.some(issue => issue.path[0] === key), key);
    }
});
