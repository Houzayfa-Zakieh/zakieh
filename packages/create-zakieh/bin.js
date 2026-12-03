#!/usr/bin/env node
import { main } from 'zakieh';

// `npm create zakieh@latest my-app -- --arch hybrid`  ->  `zakieh create my-app --arch hybrid`
main(['create', ...process.argv.slice(2)]);
