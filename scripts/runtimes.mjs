import { cpSync, mkdirSync } from 'node:fs';

// Servir na própria origem. Os binários só são baixados ao executar.
function copyRuntime(pkg, target, files) {
  const dest = 'public/runtimes/' + target;
  mkdirSync(dest, { recursive: true });
  for (const file of files) {
    cpSync('node_modules/' + pkg + '/' + file, dest + '/' + file, { recursive: true });
  }
}
copyRuntime('pyodide', 'python', [
  'pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'pyodide-lock.json', 'python_stdlib.zip',
]);
copyRuntime('@live-codes/clang-wasm', 'c', [
  'dist/clang-wasm.global.js', 'assets', 'LICENSE', 'THIRD-PARTY-NOTICES.md',
]);
