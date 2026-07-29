import { readFileSync, existsSync } from 'node:fs';

const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'));
const errors = [];
if (manifest.manifest_version !== 3) errors.push('manifest_version deve ser 3');
if (!manifest.name) errors.push('name obrigatório');
if (!/^\d+\.\d+\.\d+$/.test(manifest.version || '')) errors.push('version deve usar x.y.z');
if ((manifest.permissions || []).some((p) => !['storage'].includes(p))) errors.push('permissão não aprovada');
const expectedHosts = new Set(['https://ead.senai.br/*', 'https://ead.fieg.com.br/*']);
for (const host of manifest.host_permissions || []) if (!expectedHosts.has(host)) errors.push(`host não aprovado: ${host}`);
for (const script of manifest.content_scripts?.flatMap((item) => item.js || []) || []) if (!existsSync(script)) errors.push(`script ausente: ${script}`);
for (const css of manifest.content_scripts?.flatMap((item) => item.css || []) || []) if (!existsSync(css)) errors.push(`CSS ausente: ${css}`);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Manifest ${manifest.version} válido.`);
