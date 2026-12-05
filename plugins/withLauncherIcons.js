const fs = require('node:fs');
const path = require('node:path');
const { withAndroidManifest, withMainApplication, withDangerousMod } = require('expo/config-plugins');

const variants = Array.from({ length: 5 }, (_, index) => `alternate_${index + 1}`);
const resourceName = variant => `mercadousa_launcher_${variant}`;
const assetPath = (root, variant) => path.join(root, 'assets', 'launcher-icons', `${variant}.png`);

function withLauncherIcons(config) {
  const root = config._internal.projectRoot;
  const available = variants.filter(variant => fs.existsSync(assetPath(root, variant)));
  if (!available.length) return config;
  if (available.length !== variants.length) throw new Error('All five approved launcher PNGs must be present');

  const packageName = config.android.package;
  config = withAndroidManifest(config, mod => {
    const application = mod.modResults.manifest.application[0];
    const activity = application.activity.find(entry =>
      ['.MainActivity', `${packageName}.MainActivity`].includes(entry.$['android:name']));
    const isLauncher = filter => filter.category?.some(item =>
      item.$['android:name'] === 'android.intent.category.LAUNCHER');
    const launcherFilter = activity['intent-filter'].find(isLauncher);
    if (!launcherFilter) throw new Error('MainActivity launcher filter is missing');
    activity['intent-filter'] = activity['intent-filter'].filter(filter => !isLauncher(filter));

    const aliases = ['original', ...variants].map(variant => ({
      $: {
        'android:name': `${packageName}.Launcher_${variant}`,
        'android:targetActivity': activity.$['android:name'],
        'android:icon': variant === 'original' ? application.$['android:icon'] : `@drawable/${resourceName(variant)}`,
        'android:enabled': String(variant === 'original'),
        'android:exported': 'true',
      },
      'intent-filter': [launcherFilter],
    }));
    application['activity-alias'] = [...(application['activity-alias'] || []), ...aliases];
    return mod;
  });
  config = withMainApplication(config, mod => {
    const anchor = 'val packages = PackageList(this).packages';
    const { contents } = mod.modResults;
    if (contents.includes('packages.add(LauncherIconsPackage())')) return mod;
    if (!contents.includes(anchor)) throw new Error('React Native package registration is missing');
    mod.modResults.contents = contents.replace(anchor, `${anchor}\n              packages.add(LauncherIconsPackage())`);
    return mod;
  });
  return withDangerousMod(config, ['android', mod => {
    const main = path.join(mod.modRequest.platformProjectRoot, 'app', 'src', 'main');
    const source = path.join(main, 'java', ...packageName.split('.'));
    const drawables = path.join(main, 'res', 'drawable-nodpi');
    fs.mkdirSync(source, { recursive: true });
    fs.mkdirSync(drawables, { recursive: true });
    const kotlin = fs.readFileSync(path.join(__dirname, 'launcher-icons', 'LauncherIconsPackage.kt'), 'utf8');
    fs.writeFileSync(path.join(source, 'LauncherIconsPackage.kt'), `package ${packageName}\n\n${kotlin}`);
    for (const variant of variants) {
      fs.copyFileSync(assetPath(root, variant), path.join(drawables, `${resourceName(variant)}.png`));
    }
    return mod;
  }]);
}

module.exports = withLauncherIcons;
