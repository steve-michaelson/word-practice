// Bundles the web build into one self-contained page: dist/preview.html
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
execSync('npx expo export -p web --output-dir dist', { stdio: 'inherit' });
const read = (p) => readFileSync(join('dist', p));
const files = readdirSync('dist', { recursive: true }).map(String);
let js = read(files.find((f) => f.endsWith('.js'))).toString();
for (const f of files.filter((f) => f.endsWith('.png'))) {
  js = js.replaceAll(`"/${f}"`, () => `"data:image/png;base64,${read(f).toString('base64')}"`);
}
js = js.replaceAll('</script', '<\\/script');
const html = read('index.html').toString()
  .replace(/<script src=.*<\/script>/, () => `<script>${js}</script>`)
  .replace(/<link rel="icon"[^>]*>/, '')
  .replace(/<title>.*<\/title>/, '$&\n<meta name="claude:search" content="A phone app for learning word-game words. Pick a set, such as two-letter words or Q without U, study it with flash cards that show the word or the definition first, then take a timed test to name as many as you can. Words are drawn as letter tiles.">')
  .replace(/^<!doctype html>/i, '<!DOCTYPE html>');
writeFileSync('dist/preview.html', html);
console.log(`dist/preview.html ${(html.length / 1024).toFixed(0)} KB, unresolved assets: ${(js.match(/"\/assets\//g) ?? []).length}`);
