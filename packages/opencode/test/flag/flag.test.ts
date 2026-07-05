import { describe, expect, test, afterEach } from "bun:test"
import { Flag } from "../../src/flag/flag"

describe("Flag", () => {
  const saved = new Map<string, string | undefined>()

  function setEnv(key: string, value: string | undefined) {
    if (!saved.has(key)) saved.set(key, process.env[key])
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }

  afterEach(() => {
    for (const [key, value] of saved) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
    saved.clear()
  })

  describe("static flags are defined", () => {
    test("MIMOCODE_OUTPUT_LENGTH_CONTINUATION_LIMIT defaults to 3", () => {
      expect(Flag.MIMOCODE_OUTPUT_LENGTH_CONTINUATION_LIMIT).toBe(3)
    })

    test("MIMOCODE_INVALID_OUTPUT_CONTINUATION_LIMIT defaults to 2", () => {
      expect(Flag.MIMOCODE_INVALID_OUTPUT_CONTINUATION_LIMIT).toBe(2)
    })

    test("MIMOCODE_ENABLE_ANALYSIS is a boolean", () => {
      expect(typeof Flag.MIMOCODE_ENABLE_ANALYSIS).toBe("boolean")
    })

    test("MIMOCODE_AUTO_SHARE is a boolean", () => {
      expect(typeof Flag.MIMOCODE_AUTO_SHARE).toBe("boolean")
    })

    test("MIMOCODE_DISABLE_AUTOUPDATE is a boolean", () => {
      expect(typeof Flag.MIMOCODE_DISABLE_AUTOUPDATE).toBe("boolean")
    })

    test("MIMOCODE_DISABLE_GIT is a boolean", () => {
      expect(typeof Flag.MIMOCODE_DISABLE_GIT).toBe("boolean")
    })

    test("MIMOCODE_MIMO_ONLY is a boolean", () => {
      expect(typeof Flag.MIMOCODE_MIMO_ONLY).toBe("boolean")
    })
  })

  describe("getter-based flags evaluate at access time", () => {
    test("MIMOCODE_HOME reflects current env", () => {
      setEnv("MIMOCODE_HOME", "/tmp/test-home")
      expect(Flag.MIMOCODE_HOME).toBe("/tmp/test-home")

      setEnv("MIMOCODE_HOME", "/tmp/other-home")
      expect(Flag.MIMOCODE_HOME).toBe("/tmp/other-home")

      setEnv("MIMOCODE_HOME", undefined)
      expect(Flag.MIMOCODE_HOME).toBeUndefined()
    })

    test("MIMOCODE_CLIENT defaults to 'cli'", () => {
      setEnv("MIMOCODE_CLIENT", undefined)
      expect(Flag.MIMOCODE_CLIENT).toBe("cli")
    })

    test("MIMOCODE_CLIENT reads the env var when set", () => {
      setEnv("MIMOCODE_CLIENT", "desktop")
      expect(Flag.MIMOCODE_CLIENT).toBe("desktop")
    })

    test("MIMOCODE_PURE reflects truthy at access time", () => {
      setEnv("MIMOCODE_PURE", "true")
      expect(Flag.MIMOCODE_PURE).toBe(true)

      setEnv("MIMOCODE_PURE", "1")
      expect(Flag.MIMOCODE_PURE).toBe(true)

      setEnv("MIMOCODE_PURE", undefined)
      expect(Flag.MIMOCODE_PURE).toBe(false)

      setEnv("MIMOCODE_PURE", "false")
      expect(Flag.MIMOCODE_PURE).toBe(false)
    })

    test("MIMOCODE_DISABLE_COMPOSE_SKILLS reflects truthy at access time", () => {
      setEnv("MIMOCODE_DISABLE_COMPOSE_SKILLS", "1")
      expect(Flag.MIMOCODE_DISABLE_COMPOSE_SKILLS).toBe(true)

      setEnv("MIMOCODE_DISABLE_COMPOSE_SKILLS", undefined)
      expect(Flag.MIMOCODE_DISABLE_COMPOSE_SKILLS).toBe(false)
    })

    test("MIMOCODE_DISABLE_PROJECT_CONFIG reflects truthy at access time", () => {
      setEnv("MIMOCODE_DISABLE_PROJECT_CONFIG", "true")
      expect(Flag.MIMOCODE_DISABLE_PROJECT_CONFIG).toBe(true)

      setEnv("MIMOCODE_DISABLE_PROJECT_CONFIG", undefined)
      expect(Flag.MIMOCODE_DISABLE_PROJECT_CONFIG).toBe(false)
    })

    test("MIMOCODE_TUI_CONFIG reads env var at access time", () => {
      setEnv("MIMOCODE_TUI_CONFIG", "/some/path.json")
      expect(Flag.MIMOCODE_TUI_CONFIG).toBe("/some/path.json")

      setEnv("MIMOCODE_TUI_CONFIG", undefined)
      expect(Flag.MIMOCODE_TUI_CONFIG).toBeUndefined()
    })

    test("MIMOCODE_CONFIG_DIR reads env var at access time", () => {
      setEnv("MIMOCODE_CONFIG_DIR", "/custom/config")
      expect(Flag.MIMOCODE_CONFIG_DIR).toBe("/custom/config")

      setEnv("MIMOCODE_CONFIG_DIR", undefined)
      expect(Flag.MIMOCODE_CONFIG_DIR).toBeUndefined()
    })

    test("MIMOCODE_PLUGIN_META_FILE reads env var at access time", () => {
      setEnv("MIMOCODE_PLUGIN_META_FILE", "/meta.json")
      expect(Flag.MIMOCODE_PLUGIN_META_FILE).toBe("/meta.json")

      setEnv("MIMOCODE_PLUGIN_META_FILE", undefined)
      expect(Flag.MIMOCODE_PLUGIN_META_FILE).toBeUndefined()
    })

    test("MIMOCODE_DISABLE_CLAUDE_CODE_MCP reflects truthy at access time", () => {
      setEnv("MIMOCODE_DISABLE_CLAUDE_CODE_MCP", "true")
      expect(Flag.MIMOCODE_DISABLE_CLAUDE_CODE_MCP).toBe(true)

      setEnv("MIMOCODE_DISABLE_CLAUDE_CODE_MCP", undefined)
      setEnv("MIMOCODE_DISABLE_CLAUDE_CODE", undefined)
      expect(Flag.MIMOCODE_DISABLE_CLAUDE_CODE_MCP).toBe(false)
    })
  })
})
