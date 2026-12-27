/* Keeps the version number in one piece.
   node tools/version.js write   copies the number from package.json into the game ("npm version" does this)
   node tools/version.js check   stops when the numbers differ or when a release already has this number */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const at = f => path.join(__dirname, '..', f);
const FILE = at('public/js/version.js'), LINE = /^const VERSION='([^']*)';$/m;
const version = JSON.parse(fs.readFileSync(at('package.json'), 'utf8')).version;
const git = (...a) => execFileSync('git', a, { cwd: at('.'), encoding: 'utf8' }).trim();
const fail = text => { console.error(process.env.GITHUB_ACTIONS ? `::error::${text}` : text); process.exit(1); };

if (process.argv[2] === 'write') {
  fs.writeFileSync(FILE, fs.readFileSync(FILE, 'utf8').replace(LINE, `const VERSION='${version}';`));
} else if (process.argv[2] === 'check') {
  const lock = JSON.parse(fs.readFileSync(at('package-lock.json'), 'utf8')), shown = LINE.exec(fs.readFileSync(FILE, 'utf8'))?.[1];
  if (!/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(version)) fail(`"${version}" is not a version like 2.1.0.`);
  if (shown !== version || lock.version !== version || lock.packages[''].version !== version) fail(`The version differs between package.json (${version}), package-lock.json (${lock.version}) and public/js/version.js (${shown}). Change it with: npm version patch --no-git-tag-version`);
  /* the same commit may be built again, for example when one of the two installers failed */
  const tag = git('ls-remote', '--tags', 'origin', `refs/tags/v${version}`, `refs/tags/v${version}^{}`).split('\n').pop().split('\t')[0];
  if (tag && tag !== git('rev-parse', 'HEAD')) fail(`Version ${version} is already released. Give this one its own number: npm version patch --no-git-tag-version`);
  console.log(`Version ${version} is ready to be released.`);
} else fail('Use: node tools/version.js write | check');
