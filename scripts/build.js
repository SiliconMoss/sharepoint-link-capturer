const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'src');
const manifestsDir = path.join(rootDir, 'manifests');
const distDir = path.join(rootDir, 'dist');

// Ensure dist exists
if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir);

function buildExtension(browser, manifestName) {
    const buildDir = path.join(distDir, browser);
    fs.mkdirSync(buildDir);

    // Copy src files
    fs.readdirSync(srcDir).forEach(file => {
        fs.copyFileSync(path.join(srcDir, file), path.join(buildDir, file));
    });

    // Copy manifest
    fs.copyFileSync(
        path.join(manifestsDir, manifestName),
        path.join(buildDir, 'manifest.json')
    );

    console.log(`[${browser}] Build created at dist/${browser}`);
    return buildDir;
}

function zipDirectory(source, out) {
    const archive = archiver('zip', { zlib: { level: 9 } });
    const stream = fs.createWriteStream(out);

    return new Promise((resolve, reject) => {
        archive
            .directory(source, false)
            .on('error', err => reject(err))
            .pipe(stream)

        stream.on('close', () => resolve());
        archive.finalize();
    });
}

async function run() {
    try {
        console.log('Building for Chrome...');
        const chromeDir = buildExtension('chrome', 'manifest.chrome.json');
        await zipDirectory(chromeDir, path.join(distDir, 'sharepoint-capturer-chrome.zip'));
        console.log('Chrome zip created.');

        console.log('Building for Firefox...');
        const firefoxDir = buildExtension('firefox', 'manifest.firefox.json');
        await zipDirectory(firefoxDir, path.join(distDir, 'sharepoint-capturer-firefox.xpi'));
        console.log('Firefox xpi created.');

    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

run();
