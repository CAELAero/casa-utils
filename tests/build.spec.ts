/*
 * Copyright (c) 2026, Justin Couch
 * All rights reserved.
 *
 * This source code is licensed under the BSD-style license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(__dirname, '..');

// Inside the repo so that node can still find the dependencies. /tmp is git ignored.
const OUT_DIR = path.join(ROOT, 'tmp', 'build-spec');

describe("Compiled output", () => {
    afterAll(() => {
        fs.rmSync(OUT_DIR, { recursive: true, force: true });
    });

    // The other tests run the TypeScript source through ts-jest, so they pass even if node
    // cannot load what the build generates. Needs a separate process to avoid jest's own loader.
    it("can be loaded by node using require()", () => {
        const tsc = require.resolve('typescript/bin/tsc');
        execFileSync(process.execPath, [tsc, '--project', ROOT, '--outDir', OUT_DIR]);

        const script = `console.log(typeof require(${JSON.stringify(OUT_DIR)}).CASARegistrationLoader)`;
        const output = execFileSync(process.execPath, ['-e', script], { encoding: 'utf8' });

        expect(output.trim()).toBe('function');
    }, 60000);
});
