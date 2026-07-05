import { describe, expect, test } from "bun:test"
import { Metrics } from "../../src/metrics"

describe("Metrics.jsonByteLength", () => {
  test("returns byte length for a simple string", () => {
    expect(Metrics.jsonByteLength("hello")).toBe(Buffer.byteLength(JSON.stringify("hello"), "utf8"))
  })

  test("returns byte length for an object", () => {
    const obj = { a: 1, b: "two" }
    expect(Metrics.jsonByteLength(obj)).toBe(Buffer.byteLength(JSON.stringify(obj), "utf8"))
  })

  test("returns byte length for an array", () => {
    const arr = [1, 2, 3]
    expect(Metrics.jsonByteLength(arr)).toBe(Buffer.byteLength(JSON.stringify(arr), "utf8"))
  })

  test("returns byte length for a number", () => {
    expect(Metrics.jsonByteLength(42)).toBe(Buffer.byteLength("42", "utf8"))
  })

  test("returns byte length for boolean", () => {
    expect(Metrics.jsonByteLength(true)).toBe(Buffer.byteLength("true", "utf8"))
  })

  test("returns byte length for null", () => {
    expect(Metrics.jsonByteLength(null)).toBe(Buffer.byteLength("null", "utf8"))
  })

  test("returns 0 for undefined (not serializable)", () => {
    expect(Metrics.jsonByteLength(undefined)).toBe(0)
  })

  test("returns 0 for circular references", () => {
    const obj: Record<string, unknown> = {}
    obj.self = obj
    expect(Metrics.jsonByteLength(obj)).toBe(0)
  })

  test("handles multi-byte UTF-8 characters correctly", () => {
    const emoji = { text: "🎉" }
    expect(Metrics.jsonByteLength(emoji)).toBe(Buffer.byteLength(JSON.stringify(emoji), "utf8"))
  })

  test("returns correct length for empty object", () => {
    expect(Metrics.jsonByteLength({})).toBe(2)
  })

  test("returns correct length for empty array", () => {
    expect(Metrics.jsonByteLength([])).toBe(2)
  })

  test("returns correct length for empty string", () => {
    expect(Metrics.jsonByteLength("")).toBe(2)
  })
})
