import { createTwoFilesPatch, diffLines } from "diff"
import * as path from "path"
import { Instance } from "../project/instance"
import { SessionCwd } from "./session-cwd"
import type { SessionID } from "../session/schema"

/**
 * Resolve a possibly-relative file path to an absolute one using the session's
 * current working directory.
 */
export function resolveToolPath(filePath: string, sessionID: SessionID): string {
  if (path.isAbsolute(filePath)) return filePath
  return path.resolve(SessionCwd.get(sessionID), filePath)
}

/**
 * Compute a relative path from the worktree root, normalized to forward slashes
 * for cross-platform display consistency.
 */
export function relativeWorktreePath(absolutePath: string): string {
  return path.relative(Instance.worktree, absolutePath).replaceAll("\\", "/")
}

/**
 * Compute line-level addition/deletion counts between two file contents.
 */
export function computeDiffStats(oldContent: string, newContent: string): { additions: number; deletions: number } {
  let additions = 0
  let deletions = 0
  for (const change of diffLines(oldContent, newContent)) {
    if (change.added) additions += change.count || 0
    if (change.removed) deletions += change.count || 0
  }
  return { additions, deletions }
}

/**
 * Create a trimmed unified diff patch string between old and new file contents.
 * Combines `createTwoFilesPatch` and `trimDiff` into a single call.
 */
export function makePatch(filePath: string, oldContent: string, newContent: string): string {
  return trimDiff(createTwoFilesPatch(filePath, filePath, oldContent, newContent))
}

/**
 * Strip common leading whitespace from diff content lines for more readable output.
 */
export function trimDiff(diff: string): string {
  const lines = diff.split("\n")
  const contentLines = lines.filter(
    (line) =>
      (line.startsWith("+") || line.startsWith("-") || line.startsWith(" ")) &&
      !line.startsWith("---") &&
      !line.startsWith("+++"),
  )

  if (contentLines.length === 0) return diff

  let min = Infinity
  for (const line of contentLines) {
    const content = line.slice(1)
    if (content.trim().length > 0) {
      const match = content.match(/^(\s*)/)
      if (match) min = Math.min(min, match[1].length)
    }
  }
  if (min === Infinity || min === 0) return diff
  const trimmedLines = lines.map((line) => {
    if (
      (line.startsWith("+") || line.startsWith("-") || line.startsWith(" ")) &&
      !line.startsWith("---") &&
      !line.startsWith("+++")
    ) {
      const prefix = line[0]
      const content = line.slice(1)
      return prefix + content.slice(min)
    }
    return line
  })

  return trimmedLines.join("\n")
}

export * as DiffUtil from "./diff-util"
