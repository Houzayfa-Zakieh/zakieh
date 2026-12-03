import { Command } from 'commander';
import pc from 'picocolors';
import pkg from '../package.json';
import { UserError } from './errors';
import { addFeatureCommand, addPageCommand } from './commands/add';
import { createCommand } from './commands/create';

export async function main(argv: string[] = process.argv.slice(2)): Promise<void> {
  const program = new Command();
  program
    .name('zakieh')
    .description('Scaffold a Next.js or React project with the folder architecture you choose.')
    .version(pkg.version);

  program
    .command('create [name]')
    .description('Create a new project')
    .option('--framework <framework>', 'next or react')
    .option('--lang <language>', 'ts or js')
    .option('--arch <architecture>', 'tba, fba or hybrid')
    .option('--pages <names>', 'page names separated by commas (a "home" page is always added)')
    .option('--dynamic <names>', 'pages that get a /name/[id] route')
    .option('--layout <names>', 'pages that get their own layout')
    .option('--pm <manager>', 'npm, pnpm, yarn or bun (default: the one running the command)')
    .option('-y, --yes', 'skip the questions and use defaults for anything not given')
    .option('--no-install', 'do not install dependencies')
    .option('--no-git', 'do not initialize a git repository')
    .option('--no-credit', 'leave the "Generated with Zakieh" line out of the project README')
    .option('--dry-run', 'show the structure without writing any files')
    .action((name: string | undefined, opts) => createCommand(name, opts, pkg.version));

  const add = program.command('add').description('Add a page or a feature to an existing project');
  add
    .command('page <name>')
    .description('Add a page (run inside a project created with zakieh)')
    .option('--dynamic', 'create a /name/[id] route')
    .option('--layout', 'create a layout for the page')
    .option('--dry-run', 'show the files without writing them')
    .action((name: string, opts) => addPageCommand(name, opts));
  add
    .command('feature <name>')
    .description('Add a feature without a page, for example "auth" or "cart"')
    .option('--dry-run', 'show the files without writing them')
    .action((name: string, opts) => addFeatureCommand(name, opts));

  try {
    await program.parseAsync(argv, { from: 'user' });
  } catch (error) {
    if (error instanceof UserError) console.error(`\n${pc.red('Error:')} ${error.message}\n`);
    else console.error(error);
    process.exitCode = 1;
  }
}
