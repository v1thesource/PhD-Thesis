/**
 * Master E2E Test Suite Runner
 * Executes Tier 1 (Feature Coverage), Tier 2 (Boundary & Corner Cases),
 * Tier 3 (Cross-Feature Combinations), and Tier 4 (Real-World Scenarios).
 */

import { TestServer, TestContext, Assert } from './harness.mjs';
import { runTier1Tests } from './tier1_features.test.mjs';
import { runTier2Tests } from './tier2_boundaries.test.mjs';
import { runTier3Tests } from './tier3_combinations.test.mjs';
import { runTier4Tests } from './tier4_scenarios.test.mjs';
import { runTier6Tests } from './tier6_enhancements.test.mjs';

const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

async function main() {
  console.log(`\n${colors.bold}${colors.cyan}==============================================================${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}  PhD Thesis Dashboard — Automated Opaque-Box E2E Test Runner  ${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}==============================================================${colors.reset}\n`);

  const server = new TestServer();
  let ctx = null;
  const overallStart = Date.now();

  try {
    const port = await server.start();
    console.log(`${colors.dim}[TestServer] Local static server bound to http://127.0.0.1:${port}${colors.reset}`);

    ctx = new TestContext(server);
    await ctx.init();
    console.log(`${colors.dim}[Puppeteer] Headless Chrome initialized with WebGL support${colors.reset}\n`);

    const tiers = [
      { name: 'Tier 1: Feature Coverage (17 Features × 5 Checks)', runner: runTier1Tests, target: 85 },
      { name: 'Tier 2: Boundary & Corner Cases (17 Features × 5 Checks)', runner: runTier2Tests, target: 85 },
      { name: 'Tier 3: Cross-Feature Combinations (Pairwise)', runner: runTier3Tests, target: 17 },
      { name: 'Tier 4: Real-World Application Scenarios (Scientific)', runner: runTier4Tests, target: 5 },
      { name: 'Tier 6: Enhancements, DFT Lab, Story & Web Standards', runner: runTier6Tests, target: 9 }
    ];

    let totalPassed = 0;
    let totalFailed = 0;
    const failures = [];

    for (const tier of tiers) {
      console.log(`${colors.bold}${colors.blue}▶ Running ${tier.name}...${colors.reset}`);
      const tierStart = Date.now();
      const results = await tier.runner(ctx);
      const tierDuration = ((Date.now() - tierStart) / 1000).toFixed(2);

      const passed = results.filter(r => r.passed).length;
      const failed = results.filter(r => !r.passed).length;
      totalPassed += passed;
      totalFailed += failed;

      results.forEach(r => {
        if (!r.passed) {
          failures.push({ tier: tier.name, test: r.name, error: r.error });
          console.log(`  ${colors.red}✗ ${r.name}${colors.reset} ${colors.dim}(${r.duration}ms)${colors.reset}`);
          console.log(`    ${colors.yellow}${r.error}${colors.reset}`);
        }
      });

      const statusColor = failed === 0 ? colors.green : colors.red;
      console.log(`  ${statusColor}✔ ${passed}/${results.length} passed${colors.reset} in ${tierDuration}s\n`);
    }

    const totalDuration = ((Date.now() - overallStart) / 1000).toFixed(2);
    console.log(`${colors.bold}${colors.cyan}==============================================================${colors.reset}`);
    console.log(`${colors.bold}Test Execution Summary:${colors.reset}`);
    console.log(`  Total Test Cases:    ${totalPassed + totalFailed}`);
    console.log(`  Total Assertions:    ${Assert.assertionCount}`);
    console.log(`  Tests Passed:        ${colors.green}${totalPassed}${colors.reset}`);
    console.log(`  Tests Failed:        ${totalFailed > 0 ? colors.red + totalFailed + colors.reset : '0'}`);
    console.log(`  Elapsed Time:        ${totalDuration}s`);
    console.log(`${colors.bold}${colors.cyan}==============================================================${colors.reset}\n`);

    if (failures.length > 0) {
      console.log(`${colors.bold}${colors.red}Failed Tests (${failures.length}):${colors.reset}`);
      failures.forEach((f, idx) => {
        console.log(`  ${idx + 1}. [${f.tier}] ${f.test}`);
        console.log(`     ${colors.yellow}${f.error}${colors.reset}`);
      });
      process.exit(1);
    } else {
      console.log(`${colors.bold}${colors.green}ALL E2E TEST SUITES PASSED CLEANLY (Exit Code 0)${colors.reset}\n`);
      process.exit(0);
    }
  } catch (err) {
    console.error(`\n${colors.bold}${colors.red}Fatal Runner Error:${colors.reset}`, err);
    process.exit(1);
  } finally {
    if (ctx) await ctx.close();
    await server.stop();
  }
}

main();
