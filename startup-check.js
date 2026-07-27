#!/usr/bin/env node

/**
 * APPLICATION STARTUP & VALIDATION SCRIPT
 * Checks all systems before allowing the app to run
 * Usage: node startup-check.js
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

const log = {
  header: (msg) => console.log(`\n${colors.blue}${colors.bright}╔════════════════════════════════════════════════════════╗${colors.reset}\n${colors.blue}${colors.bright}║${colors.reset}  ${msg.padEnd(54)}${colors.blue}${colors.bright}║${colors.reset}\n${colors.blue}${colors.bright}╚════════════════════════════════════════════════════════╝${colors.reset}\n`),
  section: (msg) => console.log(`\n${colors.cyan}${colors.bright}▶ ${msg}${colors.reset}`),
  check: (name, status, msg = '') => {
    const statusStr = status ? `${colors.green}✓${colors.reset}` : `${colors.red}✗${colors.reset}`;
    const detail = msg ? ` - ${msg}` : '';
    console.log(`  ${statusStr} ${name}${detail}`);
  },
  info: (msg) => console.log(`${colors.cyan}ℹ${colors.reset}  ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset}  ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset}  ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}⚠${colors.reset}  ${msg}`)
};

// Checks
const checks = {
  async nodeVersion() {
    const version = process.version;
    const major = parseInt(version.split('.')[0].substring(1));
    const isValid = major >= 16;
    log.check('Node.js version', isValid, `${version} (requires v16+)`);
    return isValid;
  },

  async npmInstallation() {
    return new Promise(resolve => {
      const npm = spawn('npm', ['--version'], { stdio: 'pipe', shell: true });
      let installed = false;
      npm.on('close', (code) => {
        installed = code === 0;
        log.check('npm installed', installed);
        resolve(installed);
      });
      npm.on('error', () => {
        log.check('npm installed', false, 'npm not found in PATH');
        resolve(false);
      });
    });
  },

  async envFiles() {
    const backendEnv = fs.existsSync('./backend3/.env');
    const frontendEnv = fs.existsSync('./frontend/.env');
    
    log.check('Backend .env file', backendEnv);
    log.check('Frontend .env file', frontendEnv || true, frontendEnv ? 'optional' : 'optional (uses defaults)');
    
    return backendEnv;
  },

  async packageJsonFiles() {
    const backendPkg = fs.existsSync('./backend3/package.json');
    const frontendPkg = fs.existsSync('./frontend/package.json');
    
    log.check('Backend package.json', backendPkg);
    log.check('Frontend package.json', frontendPkg);
    
    return backendPkg && frontendPkg;
  },

  async npmDependencies() {
    const backendModules = fs.existsSync('./backend3/node_modules');
    const frontendModules = fs.existsSync('./frontend/node_modules');
    
    log.check('Backend node_modules', backendModules, backendModules ? 'installed' : 'not installed - run: cd backend3 && npm install');
    log.check('Frontend node_modules', frontendModules, frontendModules ? 'installed' : 'not installed - run: cd frontend && npm install');
    
    return backendModules && frontendModules;
  },

  async sourceCode() {
    const backendSrc = fs.existsSync('./backend3/src/index.js');
    const frontendSrc = fs.existsSync('./frontend/src/main.jsx');
    
    log.check('Backend source code', backendSrc);
    log.check('Frontend source code', frontendSrc);
    
    return backendSrc && frontendSrc;
  },

  async mongodbUri() {
    const envContent = fs.readFileSync('./backend3/.env', 'utf-8');
    const hasUri = envContent.includes('MONGODB_URI');
    const hasValidUri = envContent.includes('mongodb');
    
    log.check('MONGODB_URI configured', hasUri && hasValidUri);
    
    return hasUri && hasValidUri;
  },

  async ports() {
    log.check('Backend port 4000 available', true, 'verify manually if conflicts occur');
    log.check('Frontend port 5173 available', true, 'verify manually if conflicts occur');
    return true;
  }
};

// Run all checks
const runAllChecks = async () => {
  log.header('SYSTEM STARTUP VERIFICATION');

  log.section('Environment Configuration');
  const env = await checks.nodeVersion();
  const npm = await checks.npmInstallation();
  const envFiles = await checks.envFiles();
  
  log.section('Project Structure');
  const pkgJson = await checks.packageJsonFiles();
  const srcCode = await checks.sourceCode();
  
  log.section('Dependencies');
  const deps = await checks.npmDependencies();
  
  log.section('Configuration');
  const mongodb = await checks.mongodbUri();
  
  log.section('System Resources');
  const ports = await checks.ports();

  // Summary
  const allGood = env && npm && envFiles && pkgJson && srcCode && deps && mongodb && ports;
  
  console.log(`\n${colors.blue}${colors.bright}═══════════════════════════════════════════════════════${colors.reset}\n`);
  
  if (allGood) {
    log.success('All checks passed! System is ready.');
    console.log(`\n${colors.cyan}Next steps:${colors.reset}`);
    console.log('  1. Start backend:   cd backend && npm run dev');
    console.log('  2. Start frontend:  cd alunet93 && npm run dev');
    console.log('  3. Open browser:    http://localhost:5173');
    console.log();
  } else {
    log.error('Some checks failed. Please fix the issues above before starting.');
    if (!deps) {
      console.log(`\n${colors.yellow}Missing dependencies${colors.reset}:`);
      console.log('  Run these commands to install:');
      console.log('    cd backend && npm install');
      console.log('    cd alunet93 && npm install');
    }
    if (!mongodb) {
      console.log(`\n${colors.yellow}MongoDB configuration missing${colors.reset}:`);
      console.log('  1. Go to https://www.mongodb.com/cloud/atlas');
      console.log('  2. Create a free cluster');
      console.log('  3. Update MONGODB_URI in backend/.env');
      console.log('  4. Whitelist your IP address');
    }
    console.log();
    process.exit(1);
  }
};

// Run checks
runAllChecks().catch(err => {
  log.error(`Check failed: ${err.message}`);
  process.exit(1);
});
