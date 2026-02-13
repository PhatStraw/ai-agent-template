#!/usr/bin/env node

/**
 * CLI binary entry point.
 *
 * This file is the target of `bin.ai-agent` in package.json.
 * It loads dotenv, then hands off to the CLI program.
 */

import "dotenv/config";
import { createProgram } from "./cli/program.js";

const program = createProgram();
program.parse(process.argv);
