import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.argv[2];
const CONTRACT_VALUES = new Set(["Spec", "Client as ContractClient"]);

const splitContractImport = (_, names) => {
  const all = names.split(",").map((name) => name.trim());
  const values = all.filter((name) => CONTRACT_VALUES.has(name));
  const types = all.filter((name) => !CONTRACT_VALUES.has(name));
  return [
    `import {${values.join(", ")}} from '@stellar/stellar-sdk/contract';`,
    `import type {${types.join(", ")}} from '@stellar/stellar-sdk/contract';`,
  ].join("\n");
};

for (const contract of readdirSync(root)) {
  for (const file of readdirSync(join(root, contract))) {
    const path = join(root, contract, file);
    const source = readFileSync(path, "utf8")
      .replaceAll(/from '(\.\/[a-z]+)\.js'/g, "from '$1'")
      .replaceAll(/from "(\.\/[a-z]+)\.js"/g, 'from "$1"')
      .replaceAll(
        /^import \{([^}]*)\} from '@stellar\/stellar-sdk';$/gm,
        "import type {$1} from '@stellar/stellar-sdk';",
      )
      .replaceAll(/^import \{([^}]*)\} from '\.\/types';$/gm, "import type {$1} from './types';")
      .replace(
        /^import \{([^}]*)\} from '@stellar\/stellar-sdk\/contract';$/m,
        splitContractImport,
      );
    writeFileSync(path, `// @ts-nocheck\n${source}`);
  }
}
