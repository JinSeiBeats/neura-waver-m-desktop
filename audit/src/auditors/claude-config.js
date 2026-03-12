import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * claude-config auditor
 * Checks for .claude/ configuration completeness and detects drift
 * against canonical templates in master-weaver-master/templates/.
 */

const BASE_HOOKS = [
  'pre-bash-hook.ts',
  'pre-write-hook.ts',
  'on-error-hook.ts',
  'session-start-hook.ts',
]

const OPTIONAL_HOOKS = [
  'stop-hook-memory.ts',
  'pre-compact-hook.ts',
]

const BASE_RULES = [
  'database.md',
  'deployment.md',
  'token-efficiency.md',
]

const BASE_SKILLS = [
  'damage-control',
  'git-safety',
  'git-commit',
  'save-memory',
]

export const claudeConfig = {
  id: 'claude-config',
  name: 'Claude Code Config',
  category: 'tooling',

  appliesTo(repo) {
    return repo.exists && repo.type !== 'reference'
  },

  async run(repo, registry) {
    const findings = []
    const p = repo.diskPath
    const claudeDir = join(p, '.claude')

    // Resolve template paths
    const masterRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
    const templatesDir = join(masterRoot, 'templates')
    const templateHooksDir = join(templatesDir, 'claude-hooks', 'base')
    const hasTemplates = existsSync(templateHooksDir)

    // 1. Check if .claude/ exists at all
    if (!existsSync(claudeDir)) {
      findings.push({
        id: 'CLAUDE-001',
        auditor: 'claude-config',
        severity: 'high',
        title: 'Missing .claude/ directory',
        detail: 'No Claude Code configuration found. This repo cannot use hooks, skills, or rules.',
        suggestedFix: 'Create .claude/ directory with hooks, settings.json, and CLAUDE.md at repo root.',
      })
      return findings
    }

    // 2. Check for CLAUDE.md
    if (!existsSync(join(p, 'CLAUDE.md'))) {
      findings.push({
        id: 'CLAUDE-002',
        auditor: 'claude-config',
        severity: 'medium',
        title: 'Missing CLAUDE.md',
        detail: 'No CLAUDE.md found at repo root. Claude Code uses this for project-specific instructions.',
        suggestedFix: 'Create CLAUDE.md with project overview, commands, and conventions.',
      })
    }

    // 3. Check hooks directory
    const hooksDir = join(claudeDir, 'hooks')
    if (!existsSync(hooksDir)) {
      findings.push({
        id: 'CLAUDE-003',
        auditor: 'claude-config',
        severity: 'medium',
        title: 'Missing .claude/hooks/ directory',
        detail: 'No hooks directory found. Safety hooks protect against destructive operations.',
        suggestedFix: 'Create .claude/hooks/ with at least pre-bash-hook.ts and pre-write-hook.ts.',
      })
    } else {
      const existingHooks = listFiles(hooksDir)

      // Check base hooks
      for (const hook of BASE_HOOKS) {
        if (!existingHooks.includes(hook)) {
          findings.push({
            id: `CLAUDE-HOOK-${hook.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 12)}`,
            auditor: 'claude-config',
            severity: hook === 'pre-bash-hook.ts' ? 'high' : 'medium',
            title: `Missing base hook: ${hook}`,
            detail: `Expected hook ${hook} not found in .claude/hooks/.`,
            file: `.claude/hooks/${hook}`,
            suggestedFix: `Copy ${hook} from master-weaver-master/templates/claude-hooks/base/.`,
          })
        }
      }

      // Check damage-control
      if (!existsSync(join(hooksDir, 'damage-control'))) {
        findings.push({
          id: 'CLAUDE-DC',
          auditor: 'claude-config',
          severity: 'low',
          title: 'Missing damage-control/ hook library',
          detail: 'The damage-control library provides tiered file protection and pattern matching.',
          suggestedFix: 'Copy damage-control/ from master-weaver-master/templates/claude-hooks/base/damage-control/.',
        })
      }

      // Optional hooks
      const missingOptional = OPTIONAL_HOOKS.filter(h => !existingHooks.includes(h))
      if (missingOptional.length > 0) {
        findings.push({
          id: 'CLAUDE-OPT',
          auditor: 'claude-config',
          severity: 'info',
          title: `Missing optional hooks: ${missingOptional.join(', ')}`,
          detail: 'These hooks are used in more evolved repos but are not required.',
          suggestedFix: 'Consider adding from master templates for consistency.',
        })
      }

      // 3b. Compare against canonical templates (if available)
      if (hasTemplates) {
        for (const hook of [...BASE_HOOKS, ...OPTIONAL_HOOKS]) {
          const repoHookPath = join(hooksDir, hook)
          const templateHookPath = join(templateHooksDir, hook)
          if (!existsSync(repoHookPath) || !existsSync(templateHookPath)) continue

          const repoContent = readFileSync(repoHookPath, 'utf-8')
          const templateContent = readFileSync(templateHookPath, 'utf-8')

          const repoSize = repoContent.length
          const templateSize = templateContent.length
          const sizeDiff = Math.abs(repoSize - templateSize)
          const pctDiff = sizeDiff / Math.max(repoSize, templateSize)

          // Compute line-level similarity (shared lines / total unique lines)
          const similarity = computeSimilarity(repoContent, templateContent)

          if (similarity < 0.5 && sizeDiff > 500) {
            findings.push({
              id: `CLAUDE-TMPL-${hook.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 8)}`,
              auditor: 'claude-config',
              severity: pctDiff > 0.6 ? 'medium' : 'low',
              title: `Template drift: ${hook} (${Math.round(similarity * 100)}% match)`,
              detail: `This repo's ${hook} is ${repoSize} chars (${Math.round(similarity * 100)}% similar to canonical template at ${templateSize} chars). Major structural differences detected.`,
              file: `.claude/hooks/${hook}`,
              suggestedFix: 'Review differences with: diff .claude/hooks/' + hook + ' ../master-weaver-master/templates/claude-hooks/base/' + hook,
            })
          } else if (similarity < 0.8 && sizeDiff > 200) {
            findings.push({
              id: `CLAUDE-TMPL-${hook.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 8)}`,
              auditor: 'claude-config',
              severity: 'low',
              title: `Template drift: ${hook} (${Math.round(similarity * 100)}% match)`,
              detail: `Minor differences from canonical template. This repo: ${repoSize} chars, template: ${templateSize} chars.`,
              file: `.claude/hooks/${hook}`,
              suggestedFix: 'Review and sync when convenient.',
            })
          }
          // >80% similarity = considered aligned, no finding
        }
      }
    }

    // 4. Check settings.json
    const settingsPath = join(claudeDir, 'settings.json')
    if (!existsSync(settingsPath)) {
      findings.push({
        id: 'CLAUDE-004',
        auditor: 'claude-config',
        severity: 'low',
        title: 'Missing .claude/settings.json',
        detail: 'No settings.json found. Default Claude Code permissions will be used.',
        file: '.claude/settings.json',
        suggestedFix: 'Create settings.json with appropriate tool permissions.',
      })
    } else {
      try {
        const settings = JSON.parse(readFileSync(settingsPath, 'utf-8'))
        if (!settings.hooks || Object.keys(settings.hooks).length === 0) {
          findings.push({
            id: 'CLAUDE-005',
            auditor: 'claude-config',
            severity: 'medium',
            title: 'settings.json has no hooks configured',
            detail: 'Hooks directory exists but settings.json does not reference any hooks.',
            file: '.claude/settings.json',
            suggestedFix: 'Add hook event mappings to settings.json.',
          })
        }
      } catch {
        findings.push({
          id: 'CLAUDE-006',
          auditor: 'claude-config',
          severity: 'medium',
          title: 'settings.json is not valid JSON',
          detail: 'Could not parse .claude/settings.json.',
          file: '.claude/settings.json',
          suggestedFix: 'Fix JSON syntax in settings.json.',
        })
      }
    }

    // 5. Check shared rules
    const rulesDir = join(claudeDir, 'rules')
    if (existsSync(rulesDir)) {
      const existingRules = listFiles(rulesDir).filter(f => f.endsWith('.md'))
      const missingRules = BASE_RULES.filter(r => !existingRules.includes(r))
      if (missingRules.length > 0) {
        findings.push({
          id: 'CLAUDE-RULES',
          auditor: 'claude-config',
          severity: 'low',
          title: `Missing shared rules: ${missingRules.join(', ')}`,
          detail: `These rules are used across the ecosystem: ${BASE_RULES.join(', ')}`,
          suggestedFix: 'Copy from master-weaver-master/templates/claude-rules/base/.',
        })
      }

      // Check OpenMailer rule for repos that have OpenMailer
      if (repo.hasOpenmailer && !existingRules.includes('openmailer.md')) {
        findings.push({
          id: 'CLAUDE-RULES-OM',
          auditor: 'claude-config',
          severity: 'medium',
          title: 'Missing openmailer.md rule (repo uses OpenMailer)',
          detail: 'This repo has OpenMailer packages but no openmailer.md rule.',
          file: '.claude/rules/openmailer.md',
          suggestedFix: 'Copy from master-weaver-master/templates/claude-rules/base/openmailer.md.',
        })
      }
    } else {
      findings.push({
        id: 'CLAUDE-RULES-DIR',
        auditor: 'claude-config',
        severity: 'low',
        title: 'Missing .claude/rules/ directory',
        detail: 'No rules directory found. Rules provide persistent instructions to Claude.',
        suggestedFix: 'Create .claude/rules/ with database.md, deployment.md, token-efficiency.md.',
      })
    }

    // 6. Check shared skills
    const skillsDir = join(claudeDir, 'skills')
    if (existsSync(skillsDir)) {
      const existingSkills = listFiles(skillsDir)
      const missingSkills = BASE_SKILLS.filter(s => !existingSkills.includes(s))
      if (missingSkills.length > 0) {
        findings.push({
          id: 'CLAUDE-SKILLS',
          auditor: 'claude-config',
          severity: 'info',
          title: `Missing shared skills: ${missingSkills.join(', ')}`,
          detail: `These skills are used across the ecosystem: ${BASE_SKILLS.join(', ')}`,
          suggestedFix: 'Copy from master-weaver-master/templates/claude-skills/base/.',
        })
      }
    }

    // 7. Check .claude-sync.json
    const syncConfigPath = join(p, '.claude-sync.json')
    if (!existsSync(syncConfigPath)) {
      findings.push({
        id: 'CLAUDE-SYNC',
        auditor: 'claude-config',
        severity: 'low',
        title: 'Missing .claude-sync.json',
        detail: 'No sync config found. Template variables will be unresolved during mw sync.',
        suggestedFix: `Run: mw sync --init ${repo.name}`,
      })
    }

    // 8. Check settings.local.json (common junior dev miss)
    const localSettingsPath = join(claudeDir, 'settings.local.json')
    if (!existsSync(localSettingsPath)) {
      findings.push({
        id: 'CLAUDE-LOCAL',
        auditor: 'claude-config',
        severity: 'info',
        title: 'Missing settings.local.json (local developer config)',
        detail: 'No local settings found. MCP servers and tool permissions may not work.',
        suggestedFix: 'Copy from master-weaver-master/templates/claude-config/seeds/<ecosystem>/settings.local.json',
      })
    }

    // 9. Check commands/skills directory and base skill coverage
    const commandsDir = join(claudeDir, 'commands')
    const skillsDirLegacy = join(claudeDir, 'skills')
    const activeSkillsDir = existsSync(commandsDir) ? commandsDir : existsSync(skillsDirLegacy) ? skillsDirLegacy : null

    if (activeSkillsDir) {
      // Check if using legacy path
      if (activeSkillsDir === skillsDirLegacy && !existsSync(commandsDir)) {
        findings.push({
          id: 'CLAUDE-SKILLS-PATH',
          auditor: 'claude-config',
          severity: 'low',
          title: 'Using legacy .claude/skills/ path',
          detail: 'Claude Code now uses .claude/commands/ for user-invocable skills.',
          suggestedFix: 'Rename .claude/skills/ to .claude/commands/',
        })
      }

      // Skills template drift (compare against base templates)
      const templateSkillsDir = join(templatesDir, 'claude-skills', 'base')
      if (existsSync(templateSkillsDir)) {
        const templateSkills = listFiles(templateSkillsDir).filter(f => !f.endsWith('.template'))
        const repoSkills = listFiles(activeSkillsDir)

        for (const skill of templateSkills) {
          const repoSkillPath = join(activeSkillsDir, skill, 'SKILL.md')
          const templateSkillPath = join(templateSkillsDir, skill, 'SKILL.md')

          if (!existsSync(templateSkillPath)) continue
          if (!existsSync(repoSkillPath)) continue

          const repoContent = readFileSync(repoSkillPath, 'utf-8')
          const templateContent = readFileSync(templateSkillPath, 'utf-8')
          const similarity = computeSimilarity(repoContent, templateContent)

          if (similarity < 0.5) {
            findings.push({
              id: `CLAUDE-SKILL-${skill.toUpperCase().slice(0, 10)}`,
              auditor: 'claude-config',
              severity: 'low',
              title: `Skill drift: ${skill} (${Math.round(similarity * 100)}% match)`,
              detail: `The ${skill} skill has diverged significantly from the canonical template.`,
              file: `.claude/commands/${skill}/SKILL.md`,
              suggestedFix: 'Review and resync with: mw sync skills',
            })
          }
        }
      }
    }

    // 10. Rules template drift
    if (existsSync(rulesDir)) {
      const templateRulesDir = join(templatesDir, 'claude-rules', 'base')
      if (existsSync(templateRulesDir)) {
        const templateRules = listFiles(templateRulesDir).filter(f => f.endsWith('.md'))
        const repoRules = listFiles(rulesDir).filter(f => f.endsWith('.md'))

        for (const rule of templateRules) {
          const repoRulePath = join(rulesDir, rule)
          const templateRulePath = join(templateRulesDir, rule)

          if (!existsSync(repoRulePath) || !existsSync(templateRulePath)) continue

          const repoContent = readFileSync(repoRulePath, 'utf-8')
          const templateContent = readFileSync(templateRulePath, 'utf-8')
          const similarity = computeSimilarity(repoContent, templateContent)

          if (similarity < 0.5) {
            findings.push({
              id: `CLAUDE-RULE-${rule.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 10)}`,
              auditor: 'claude-config',
              severity: 'low',
              title: `Rule drift: ${rule} (${Math.round(similarity * 100)}% match)`,
              detail: `The ${rule} rule has diverged significantly from the canonical template.`,
              file: `.claude/rules/${rule}`,
              suggestedFix: 'Review and resync with: mw sync rules',
            })
          }
        }
      }
    }

    // 11. Ecosystem-specific hook checks
    const ecoHooksMap = {
      finder: ['product-key-consolidated.ts', 'product-key-validator.ts', 'schema-drift-detector.ts', 'shared-package-guard.ts', 'deploy-safety.ts'],
      odyn: ['device-key-hook.ts', 'cad-safety-hook.ts', 'thermal-validator.ts', 'pin-conflict-detector.ts'],
    }

    if (repo.ecosystem && ecoHooksMap[repo.ecosystem] && existsSync(hooksDir)) {
      const existingHooks = listFiles(hooksDir)
      const expectedEcoHooks = ecoHooksMap[repo.ecosystem]
      const missingEcoHooks = expectedEcoHooks.filter(h => !existingHooks.includes(h))

      if (missingEcoHooks.length > 0) {
        findings.push({
          id: `CLAUDE-ECO-${repo.ecosystem.toUpperCase()}`,
          auditor: 'claude-config',
          severity: 'low',
          title: `Missing ${repo.ecosystem} ecosystem hooks: ${missingEcoHooks.join(', ')}`,
          detail: `Expected ${repo.ecosystem}-specific hooks not found.`,
          suggestedFix: `Copy from master-weaver-master/templates/claude-hooks/${repo.ecosystem}/`,
        })
      }
    }

    return findings
  },
}

/**
 * Compute line-level similarity between two text files.
 * Returns a ratio between 0 (completely different) and 1 (identical).
 */
function computeSimilarity(contentA, contentB) {
  const linesA = new Set(contentA.split('\n').map(l => l.trim()).filter(l => l.length > 5))
  const linesB = new Set(contentB.split('\n').map(l => l.trim()).filter(l => l.length > 5))

  if (linesA.size === 0 && linesB.size === 0) return 1
  if (linesA.size === 0 || linesB.size === 0) return 0

  let shared = 0
  for (const line of linesA) {
    if (linesB.has(line)) shared++
  }

  const union = new Set([...linesA, ...linesB]).size
  return shared / union
}

function listFiles(dirPath) {
  try {
    return readdirSync(dirPath).filter(f => !f.startsWith('.'))
  } catch {
    return []
  }
}
