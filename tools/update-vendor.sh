#!/bin/sh
# Copia os motores (Python/Pyodide e SQLite/sql.js) de node_modules para vendor/.
# Uso: npm install && npm run vendor
set -e
mkdir -p vendor/pyodide vendor/sqljs
cp node_modules/pyodide/pyodide.mjs node_modules/pyodide/pyodide.asm.mjs node_modules/pyodide/pyodide.asm.wasm \
   node_modules/pyodide/python_stdlib.zip node_modules/pyodide/pyodide-lock.json vendor/pyodide/
cp node_modules/sql.js/dist/sql-wasm.js node_modules/sql.js/dist/sql-wasm.wasm vendor/sqljs/
echo "vendor/ atualizado."
