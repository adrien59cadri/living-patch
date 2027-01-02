import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { expect, it } from 'vitest';

function runtimeImports(source: string): string[] {
  const file = ts.createSourceFile('module.ts', source, ts.ScriptTarget.Latest, true);
  const imports: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node) && !node.importClause?.isTypeOnly && ts.isStringLiteral(node.moduleSpecifier)) {
      imports.push(node.moduleSpecifier.text);
    } else if (ts.isExportDeclaration(node) && !node.isTypeOnly && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      imports.push(node.moduleSpecifier.text);
    } else if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isIdentifier(node.expression) && node.expression.text === 'require')) && node.arguments.length === 1 &&
      ts.isStringLiteral(node.arguments[0])) {
      imports.push(node.arguments[0].text);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return imports.filter(name => name.startsWith('.'));
}

function pathTo(start: string, target: string, read: (path: string) => string | undefined): string[] | undefined {
  const seen = new Set<string>();
  const visit = (path: string): string[] | undefined => {
    if (path === target) return [path];
    if (seen.has(path)) return;
    seen.add(path);
    const source = read(path);
    if (source === undefined) throw new Error(`Cannot read ${path}`);
    for (const name of runtimeImports(source)) {
      const base = resolve(dirname(path), name);
      const next = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, `${base}/index.ts`, `${base}/index.tsx`]
        .find(candidate => read(candidate) !== undefined);
      if (!next) throw new Error(`Cannot resolve ${name} from ${path}`);
      const tail = visit(next);
      if (tail) return [path, ...tail];
    }
  };
  return visit(start);
}

it('keeps prices from depending on actions at runtime', () => {
  const dir = dirname(fileURLToPath(import.meta.url));
  const read = (path: string) => existsSync(path) && !ts.sys.directoryExists(path) ? readFileSync(path, 'utf8') : undefined;
  expect(pathTo(resolve(dir, '../prices.ts'), resolve(dir, '../actions.ts'), read)).toBeUndefined();
});

it('detects an indirect runtime cycle but ignores type-only imports', () => {
  const files = new Map([
    ['/actions.ts', "import { price } from './prices';"],
    ['/prices.ts', "import type { Action } from './actions'; export { helper } from './helper';"],
    ['/helper.ts', "import { act } from './actions';"],
  ]);
  expect(pathTo('/prices.ts', '/actions.ts', path => files.get(path))).toEqual(['/prices.ts', '/helper.ts', '/actions.ts']);
  files.set('/helper.ts', "import type { Action } from './actions';");
  expect(pathTo('/prices.ts', '/actions.ts', path => files.get(path))).toBeUndefined();
});
