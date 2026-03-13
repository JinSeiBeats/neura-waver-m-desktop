import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

/**
 * admin-modules auditor
 * Checks module toggle system consistency across finder apps and admin-starter.
 * Verifies modules.config.ts and sidebar-config.ts are aligned.
 */
export const adminModules = {
  id: 'admin-modules',
  name: 'Admin Module Toggles',
  category: 'consistency',

  appliesTo(repo) {
    if (!repo.exists) return false
    const ecosystem = repo.ecosystem || ''
    return ['finder', 'admin'].includes(ecosystem) || repo.name?.includes('finder')
  },

  async run(repo) {
    const findings = []
    const p = repo.diskPath

    // Determine modules.config path
    const modulePaths = [
      join(p, 'src/modules.config.ts'),
      join(p, 'apps/admin/src/modules.config.ts'),
    ]
    const modulesPath = modulePaths.find(existsSync)

    // 1. Check modules.config.ts exists
    if (!modulesPath) {
      findings.push({
        id: 'ADMIN-MOD-001',
        auditor: 'admin-modules',
        severity: 'high',
        title: 'Missing modules.config.ts',
        detail: `No modules.config.ts found in ${repo.name}. Admin module toggle system not implemented.`,
        suggestedFix: 'Create src/modules.config.ts with ENABLED_MODULES, isModuleEnabled(), and EXTRACTED_MODULE_INFO.',
      })
      return findings
    }

    const content = readFileSync(modulesPath, 'utf8')

    // 2. Check ENABLED_MODULES export
    if (!content.includes('export const ENABLED_MODULES')) {
      findings.push({
        id: 'ADMIN-MOD-002',
        auditor: 'admin-modules',
        severity: 'high',
        title: 'Missing ENABLED_MODULES export',
        detail: `modules.config.ts in ${repo.name} does not export ENABLED_MODULES.`,
        suggestedFix: 'Add export const ENABLED_MODULES = { ... } as const;',
      })
    }

    // 3. Check isModuleEnabled export
    if (!content.includes('export function isModuleEnabled')) {
      findings.push({
        id: 'ADMIN-MOD-003',
        auditor: 'admin-modules',
        severity: 'high',
        title: 'Missing isModuleEnabled function',
        detail: `modules.config.ts in ${repo.name} does not export isModuleEnabled().`,
        suggestedFix: 'Add export function isModuleEnabled(module: ModuleName): boolean { return ENABLED_MODULES[module]; }',
      })
    }

    // 4. Check EXTRACTED_MODULE_INFO
    if (!content.includes('EXTRACTED_MODULE_INFO')) {
      findings.push({
        id: 'ADMIN-MOD-004',
        auditor: 'admin-modules',
        severity: 'medium',
        title: 'Missing EXTRACTED_MODULE_INFO',
        detail: `modules.config.ts in ${repo.name} does not include EXTRACTED_MODULE_INFO metadata.`,
        suggestedFix: 'Add EXTRACTED_MODULE_INFO mapping extracted modules to their new app/port/repo.',
      })
    }

    // 5. Check required module keys
    const requiredModules = ['community', 'consent', 'partnerships', 'email', 'analytics', 'legal', 'accounting', 'marketing', 'campaigns', 'paidAds']
    for (const mod of requiredModules) {
      if (!content.includes(`${mod}:`)) {
        findings.push({
          id: 'ADMIN-MOD-005',
          auditor: 'admin-modules',
          severity: 'medium',
          title: `Missing module key: ${mod}`,
          detail: `modules.config.ts in ${repo.name} does not define the "${mod}" module toggle.`,
          suggestedFix: `Add ${mod}: true/false to ENABLED_MODULES.`,
        })
      }
    }

    // 6. Check extracted modules are disabled
    const extractedModules = ['email', 'analytics', 'legal', 'accounting', 'marketing', 'campaigns', 'paidAds']
    for (const mod of extractedModules) {
      const regex = new RegExp(`${mod}:\\s*true`)
      if (regex.test(content)) {
        findings.push({
          id: 'ADMIN-MOD-006',
          auditor: 'admin-modules',
          severity: 'high',
          title: `Extracted module "${mod}" is enabled`,
          detail: `${repo.name} has ${mod}: true, but this module has been extracted to a separate app.`,
          suggestedFix: `Set ${mod}: false in ENABLED_MODULES. The module is now in a separate app.`,
        })
      }
    }

    // 7. Check @extracted annotations
    for (const mod of extractedModules) {
      if (!content.includes(`@extracted`)) {
        findings.push({
          id: 'ADMIN-MOD-007',
          auditor: 'admin-modules',
          severity: 'low',
          title: 'Missing @extracted annotations',
          detail: `modules.config.ts in ${repo.name} lacks @extracted JSDoc annotations for extracted modules.`,
          suggestedFix: 'Add /** @extracted AppName — description (port XXXX) */ comments above extracted modules.',
        })
        break // Only report once
      }
    }

    // 8. Check sidebar-config uses isModuleEnabled
    const sidebarPaths = [
      join(p, 'src/app/[locale]/admin/sidebar-config.ts'),
      join(p, 'apps/admin/src/app/[locale]/admin/sidebar-config.ts'),
    ]
    const sidebarPath = sidebarPaths.find(existsSync)

    if (sidebarPath) {
      const sidebarContent = readFileSync(sidebarPath, 'utf8')

      if (!sidebarContent.includes('isModuleEnabled')) {
        findings.push({
          id: 'ADMIN-MOD-008',
          auditor: 'admin-modules',
          severity: 'high',
          title: 'Sidebar not using module toggle system',
          detail: `sidebar-config.ts in ${repo.name} does not import/use isModuleEnabled.`,
          suggestedFix: 'Import isModuleEnabled from modules.config and filter ALL_SIDEBAR_ENTRIES.',
        })
      }

      if (!sidebarContent.includes('ALL_SIDEBAR_ENTRIES')) {
        findings.push({
          id: 'ADMIN-MOD-009',
          auditor: 'admin-modules',
          severity: 'medium',
          title: 'Sidebar missing ALL_SIDEBAR_ENTRIES pattern',
          detail: `sidebar-config.ts in ${repo.name} does not use the ALL_SIDEBAR_ENTRIES + .filter() pattern.`,
          suggestedFix: 'Use const ALL_SIDEBAR_ENTRIES: SidebarEntry[] = [...]; export const SIDEBAR_CONFIG = ALL_SIDEBAR_ENTRIES.filter(e => !e.module || isModuleEnabled(e.module));',
        })
      }

      // Check devtools paths are normalized
      const devtoolsBadPaths = ['/bug-hunt', '/dev-flow', '/agent-config'].filter(
        path => sidebarContent.includes(`hrefSuffix: "${path}"`)
      )
      if (devtoolsBadPaths.length > 0) {
        findings.push({
          id: 'ADMIN-MOD-010',
          auditor: 'admin-modules',
          severity: 'medium',
          title: 'Non-normalized devtools paths',
          detail: `sidebar-config.ts in ${repo.name} has devtools items without /devtools/ prefix: ${devtoolsBadPaths.join(', ')}`,
          suggestedFix: 'Prefix all devtools sidebar items with /devtools/.',
        })
      }
    } else {
      findings.push({
        id: 'ADMIN-MOD-011',
        auditor: 'admin-modules',
        severity: 'medium',
        title: 'Missing sidebar-config.ts',
        detail: `No sidebar-config.ts found in ${repo.name}.`,
        suggestedFix: 'Create sidebar-config.ts with SidebarEntry types and module filtering.',
      })
    }

    return findings
  },
}
