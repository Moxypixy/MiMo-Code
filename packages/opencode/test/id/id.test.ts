import { describe, expect, test } from "bun:test"
import { Identifier } from "../../src/id/id"

describe("Identifier", () => {
  describe("ascending", () => {
    test("generates an ID with the correct prefix", () => {
      const id = Identifier.ascending("session")
      expect(id).toMatch(/^ses_/)
    })

    test("returns the given ID when it matches the prefix", () => {
      const id = Identifier.ascending("session", "ses_abc123")
      expect(id).toBe("ses_abc123")
    })

    test("throws when the given ID does not match the prefix", () => {
      expect(() => Identifier.ascending("session", "msg_abc123")).toThrow("does not start with ses")
    })

    test("generates unique IDs on successive calls", () => {
      const a = Identifier.ascending("event")
      const b = Identifier.ascending("event")
      expect(a).not.toBe(b)
    })

    test("generates IDs that sort in ascending order", () => {
      const ids = Array.from({ length: 10 }, () => Identifier.ascending("message"))
      const sorted = [...ids].sort()
      expect(ids).toEqual(sorted)
    })
  })

  describe("descending", () => {
    test("generates an ID with the correct prefix", () => {
      const id = Identifier.descending("permission")
      expect(id).toMatch(/^per_/)
    })

    test("returns the given ID when it matches the prefix", () => {
      const id = Identifier.descending("permission", "per_xyz")
      expect(id).toBe("per_xyz")
    })

    test("throws when the given ID does not match the prefix", () => {
      expect(() => Identifier.descending("permission", "ses_xyz")).toThrow("does not start with per")
    })

    test("generates IDs whose time component sorts in reverse of generation order", () => {
      const ids = Array.from({ length: 10 }, () => Identifier.descending("message"))
      const sorted = [...ids].sort()
      expect(ids).toEqual(sorted.reverse())
    })
  })

  describe("create", () => {
    test("produces an ID prefixed with the given string", () => {
      const id = Identifier.create("custom", "ascending")
      expect(id.startsWith("custom_")).toBe(true)
    })

    test("accepts an explicit timestamp", () => {
      const ts = 1700000000000
      const a = Identifier.create("x", "ascending", ts)
      const b = Identifier.create("x", "ascending", ts)
      expect(a.startsWith("x_")).toBe(true)
      expect(b.startsWith("x_")).toBe(true)
      expect(a).not.toBe(b)
    })
  })

  describe("timestamp", () => {
    test("extracts a consistent value from the same ID", () => {
      const id = Identifier.create("ses", "ascending")
      const ts1 = Identifier.timestamp(id)
      const ts2 = Identifier.timestamp(id)
      expect(ts1).toBe(ts2)
    })

    test("returns a numeric value", () => {
      const id = Identifier.ascending("session")
      expect(typeof Identifier.timestamp(id)).toBe("number")
      expect(Number.isFinite(Identifier.timestamp(id))).toBe(true)
    })

    test("extracts monotonically increasing timestamps from sequential ascending IDs", () => {
      const id1 = Identifier.ascending("session")
      const id2 = Identifier.ascending("session")
      expect(Identifier.timestamp(id2)).toBeGreaterThanOrEqual(Identifier.timestamp(id1))
    })
  })

  describe("schema", () => {
    test("validates an ID with the correct prefix", () => {
      const s = Identifier.schema("session")
      expect(s.safeParse("ses_abc123").success).toBe(true)
    })

    test("rejects an ID with the wrong prefix", () => {
      const s = Identifier.schema("session")
      expect(s.safeParse("msg_abc123").success).toBe(false)
    })

    test("rejects a non-string value", () => {
      const s = Identifier.schema("event")
      expect(s.safeParse(123).success).toBe(false)
    })
  })

  describe("all prefixes produce valid IDs", () => {
    const prefixes = [
      "event",
      "session",
      "message",
      "permission",
      "question",
      "user",
      "part",
      "pty",
      "tool",
      "workspace",
      "entry",
      "workflow",
    ] as const

    for (const prefix of prefixes) {
      test(`ascending("${prefix}") generates a valid ID`, () => {
        const id = Identifier.ascending(prefix)
        expect(id).toMatch(/_/)
        expect(id.length).toBeGreaterThan(5)
      })
    }
  })
})
