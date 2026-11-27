import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const destination = new URL('../public/releases.json', import.meta.url);
const repo = 'huluxiaohuowa/huluxiaohuowa-web';
const apiOrigin = 'https://api.cnb.cool';
const releasePath = `/${repo}/-/releases`;
const token = process.env.CNB_TOKEN;
const releases = JSON.parse(await readFile(destination, 'utf8').catch(error => {
  if (error.code !== 'ENOENT') throw error;
  return '{}';
}));

async function json(url) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'Huowa-Personal-Site' },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function cnb(path, { method = 'GET', body, allowMissing = false } = {}) {
  const url = new URL(path, apiOrigin);
  if (url.origin !== apiOrigin || !url.pathname.startsWith(releasePath)) {
    throw new Error('Unexpected CNB API destination');
  }
  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
    redirect: 'error',
    signal: AbortSignal.timeout(20000),
  });
  if (allowMissing && response.status === 404) return null;
  if (!response.ok) throw new Error(`CNB ${method} returned HTTP ${response.status}`);
  const content = await response.text();
  return content ? JSON.parse(content) : null;
}

async function uploadAsset(id, asset) {
  const download = await fetch(asset.browser_download_url, { signal: AbortSignal.timeout(120000) });
  if (!download.ok) throw new Error(`Source asset HTTP ${download.status}`);
  const file = Buffer.from(await download.arrayBuffer());
  if (file.length !== asset.size) throw new Error('Source asset size mismatch');
  if (asset.digest?.startsWith('sha256:')) {
    const digest = 'sha256:' + createHash('sha256').update(file).digest('hex');
    if (digest !== asset.digest) throw new Error('Source asset checksum mismatch');
  }
  const signed = await cnb(`${releasePath}/${id}/asset-upload-url`, {
    method: 'POST',
    body: { asset_name: asset.name, size: file.length, overwrite: false, ttl: 0 },
  });
  if (!signed?.upload_url?.startsWith('https://') || !signed.verify_url) {
    throw new Error('CNB did not return an upload destination');
  }
  const put = await fetch(signed.upload_url, {
    method: 'PUT',
    body: file,
    redirect: 'error',
    signal: AbortSignal.timeout(120000),
  });
  if (!put.ok) throw new Error(`Asset upload returned HTTP ${put.status}`);
  const confirmation = new URL(signed.verify_url, apiOrigin);
  confirmation.searchParams.set('ttl', '0');
  await cnb(confirmation, { method: 'POST' });
}

function github(sourceRepo, prefix, patterns) {
  return async () => {
    if (!token) throw new Error('CNB_TOKEN is required for the release mirrors');
    const release = await json(`https://api.github.com/repos/huluxiaohuowa/${sourceRepo}/releases/latest`);
    const version = release.tag_name?.replace(/^v/, '');
    if (!version || !release.published_at) throw new Error('No public release metadata');
    const tag = `${prefix}-${release.tag_name}`;
    const assets = Object.fromEntries(Object.entries(patterns).map(([key, pattern]) => {
      const asset = release.assets?.find(item => pattern.test(item.name));
      if (!asset?.browser_download_url?.startsWith('https://github.com/')) {
        throw new Error(`No matching public release asset for ${key}`);
      }
      return [key, asset];
    }));
    const detail = `${releasePath}/tags/${encodeURIComponent(tag)}`;
    let mirror = await cnb(detail, { allowMissing: true });
    if (!mirror) {
      const created = await cnb(releasePath, {
        method: 'POST',
        body: {
          tag_name: tag,
          target_commitish: 'main',
          name: `${prefix} ${version}`,
          body: `Source release: ${release.html_url}\n\nOriginal release date: ${release.published_at.slice(0, 10)}`,
          make_latest: 'false',
          draft: false,
        },
      });
      mirror = created?.id ? created : await cnb(detail);
    }
    for (const asset of Object.values(assets)) {
      const existing = mirror.assets?.find(item => item.name === asset.name);
      if (existing?.size === asset.size) continue;
      if (existing) throw new Error(`Existing asset size differs for ${asset.name}`);
      await uploadAsset(mirror.id, asset);
    }
    const verified = await cnb(detail);
    return Object.fromEntries(Object.entries(assets).map(([key, asset]) => {
      if (!verified.assets?.some(item => item.name === asset.name && item.size === asset.size)) {
        throw new Error(`CNB did not confirm ${asset.name}`);
      }
      return [key, {
        version,
        publishedAt: release.published_at,
        url: `https://cnb.cool${releasePath}/download/${encodeURIComponent(tag)}/${encodeURIComponent(asset.name)}`,
      }];
    }));
  };
}

function appStore(key, id) {
  return async () => {
    for (const country of ['cn', 'us']) {
      try {
        const lookup = await json(`https://itunes.apple.com/lookup?id=${id}&country=${country}&entity=software`);
        const app = lookup.results?.find(item => item.trackId === id);
        if (app?.version && app.trackViewUrl) {
          const url = new URL(app.trackViewUrl);
          if (url.origin !== 'https://apps.apple.com') throw new Error('Unexpected App Store hostname');
          return { [key]: {
            version: app.version,
            publishedAt: app.currentVersionReleaseDate || null,
            url: url.origin + url.pathname,
            storefront: country,
          } };
        }
      } catch (error) {
        console.warn(`App Store ${id} (${country}): ${error.message}`);
      }
    }
    throw new Error('No public App Store version');
  };
}

const providers = [
  { keys: ['wubi-mac'], load: github('wa-wubi', 'wa-wubi', { 'wubi-mac': /^WA-Wubi-.*\.dmg$/ }) },
  { keys: ['wubi-ios'], load: appStore('wubi-ios', 6836243127) },
  { keys: ['linvell-mac'], load: github('Linvell', 'linvell', { 'linvell-mac': /^Linvell-.*-universal\.dmg$/ }) },
  { keys: ['chem-apple'], load: appStore('chem-apple', 6809643025) },
  { keys: ['chem-deploy', 'chem-vos'], load: github('wachem-web', 'wa-chem', {
    'chem-deploy': /^wa-chem_deploy_.*\.tar\.gz$/,
    'chem-vos': /^wa-chem_.*_pull\.tar$/,
  }) },
  { keys: ['score-ios'], load: appStore('score-ios', 6814684496) },
  { keys: ['dd-deploy', 'dd-vos'], load: github('wa-dd-docs', 'wa-dd', {
    'dd-deploy': /^wa-dd_deploy_.*\.tar\.gz$/,
    'dd-vos': /^wa-dd_.*_pull\.tar$/,
  }) },
];

const results = await Promise.allSettled(providers.map(({ load }) => load()));
const updated = {};
for (const [index, { keys }] of providers.entries()) {
  const result = results[index];
  if (result.status === 'fulfilled') Object.assign(updated, result.value);
  else if (keys.every(key => releases[key] && !releases[key].url.startsWith('https://github.com/'))) {
    for (const key of keys) updated[key] = releases[key];
    console.warn(`${keys.join(', ')}: keeping the last published value (${result.reason.message})`);
  } else {
    console.error(`${keys.join(', ')}: ${result.reason.message}`);
    process.exitCode = 1;
  }
}

if (!process.exitCode) await writeFile(destination, JSON.stringify(updated, null, 2) + '\n');
