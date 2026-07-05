import { describe, expect, test } from "bun:test"
import { buildHeader, APP_ID, ENDPOINT } from "../../src/metrics/client"

describe("metrics/client", () => {
  describe("buildHeader", () => {
    test("returns the correct app_id", () => {
      const header = buildHeader("model_call")
      expect(header.app_id).toBe(APP_ID)
    })

    test("sets the event type", () => {
      expect(buildHeader("model_call").event).toBe("model_call")
      expect(buildHeader("tool_call").event).toBe("tool_call")
      expect(buildHeader("agent_request").event).toBe("agent_request")
    })

    test("generates a UUID instance_id", () => {
      const header = buildHeader("model_call")
      expect(header.instance_id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/)
      expect(header.instance_id_type).toBe("uuid")
    })

    test("generates unique instance_id per call", () => {
      const a = buildHeader("model_call")
      const b = buildHeader("model_call")
      expect(a.instance_id).not.toBe(b.instance_id)
    })

    test("sets e_ts to a recent timestamp", () => {
      const before = Date.now()
      const header = buildHeader("model_call")
      const after = Date.now()
      expect(header.e_ts).toBeGreaterThanOrEqual(before)
      expect(header.e_ts).toBeLessThanOrEqual(after)
    })

    test("omits uid fields when no sessionID is provided", () => {
      const header = buildHeader("model_call")
      expect(header.uid).toBeUndefined()
      expect(header.uid_type).toBeUndefined()
    })

    test("sets uid fields when sessionID is provided", () => {
      const header = buildHeader("tool_call", "ses_abc123")
      expect(header.uid).toBe("ses_abc123")
      expect(header.uid_type).toBe("session_id")
    })
  })

  describe("constants", () => {
    test("ENDPOINT is a valid URL", () => {
      expect(() => new URL(ENDPOINT)).not.toThrow()
    })

    test("APP_ID is a non-empty string", () => {
      expect(APP_ID.length).toBeGreaterThan(0)
    })
  })
})
