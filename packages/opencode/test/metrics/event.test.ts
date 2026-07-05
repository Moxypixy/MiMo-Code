import { describe, expect, test } from "bun:test"
import { Metrics } from "../../src/metrics"

describe("metrics/event schemas", () => {
  describe("ModelCall", () => {
    test("has the correct event type", () => {
      expect(Metrics.ModelCall.type).toBe("metrics.model_call")
    })

    test("validates a well-formed payload", () => {
      const result = Metrics.ModelCall.properties.safeParse({
        sessionID: "ses_123",
        finish_reason: "stop",
        ttft_ms: 100,
        latency_ms: 500,
        cached_read_tokens: 0,
        model_id: "gpt-4",
        provider: "openai",
        total_tokens_in: 1000,
        total_tokens_out: 200,
      })
      expect(result.success).toBe(true)
    })

    test("allows optional ttft_ms", () => {
      const result = Metrics.ModelCall.properties.safeParse({
        sessionID: "ses_123",
        finish_reason: "stop",
        latency_ms: 500,
        cached_read_tokens: 0,
        model_id: "gpt-4",
        provider: "openai",
        total_tokens_in: 1000,
        total_tokens_out: 200,
      })
      expect(result.success).toBe(true)
    })

    test("rejects missing required fields", () => {
      const result = Metrics.ModelCall.properties.safeParse({
        sessionID: "ses_123",
      })
      expect(result.success).toBe(false)
    })
  })

  describe("ToolCall", () => {
    test("has the correct event type", () => {
      expect(Metrics.ToolCall.type).toBe("metrics.tool_call")
    })

    test("validates a well-formed payload", () => {
      const result = Metrics.ToolCall.properties.safeParse({
        sessionID: "ses_123",
        tool_name: "bash",
        input_bytes: 256,
        output_bytes: 1024,
        tool_call_id: "tool_abc",
        tool_call_status: "success",
      })
      expect(result.success).toBe(true)
    })

    test("accepts 'error' as tool_call_status", () => {
      const result = Metrics.ToolCall.properties.safeParse({
        sessionID: "ses_123",
        tool_name: "bash",
        input_bytes: 256,
        output_bytes: 1024,
        tool_call_id: "tool_abc",
        tool_call_status: "error",
      })
      expect(result.success).toBe(true)
    })

    test("rejects invalid tool_call_status", () => {
      const result = Metrics.ToolCall.properties.safeParse({
        sessionID: "ses_123",
        tool_name: "bash",
        input_bytes: 256,
        output_bytes: 1024,
        tool_call_id: "tool_abc",
        tool_call_status: "timeout",
      })
      expect(result.success).toBe(false)
    })
  })

  describe("AgentRequest", () => {
    test("has the correct event type", () => {
      expect(Metrics.AgentRequest.type).toBe("metrics.agent_request")
    })

    test("validates a well-formed payload", () => {
      const result = Metrics.AgentRequest.properties.safeParse({
        sessionID: "ses_123",
        phase: "execute",
        task_type: "code_edit",
        surface: "cli",
        total_tokens_in: 5000,
        total_tokens_out: 1000,
        files_changed: 3,
        validation_status: "passed",
      })
      expect(result.success).toBe(true)
    })

    test("rejects missing required fields", () => {
      const result = Metrics.AgentRequest.properties.safeParse({
        sessionID: "ses_123",
        phase: "execute",
      })
      expect(result.success).toBe(false)
    })
  })
})
