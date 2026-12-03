import pc from 'picocolors';
import { AUTHOR_NAME, AUTHOR_NAME_AR, WEBSITE } from './constants';

/**
 * Many terminals do not shape or order Arabic text correctly, so the terminal banner
 * shows the English name by default. Set ZAKIEH_ARABIC=1 to also show the Arabic name.
 */
function authorLabel(): string {
  return process.env.ZAKIEH_ARABIC === '1' ? `${AUTHOR_NAME} (${AUTHOR_NAME_AR})` : AUTHOR_NAME;
}

export function banner(): string {
  return [
    '',
    `  ${pc.bold(pc.yellow('ZAKIEH'))}  ${pc.dim('·')}  by ${authorLabel()}`,
    `  ${pc.dim(WEBSITE)}`,
    '',
  ].join('\n');
}

export function closingLine(): string {
  return `${pc.dim('Generated with Zakieh by')} ${authorLabel()} ${pc.dim('·')} ${pc.dim(WEBSITE)}`;
}

/** Credit line added at the end of a generated project's README (omitted with --no-credit). */
export function readmeCredit(): string {
  return `---\n\nGenerated with [Zakieh](${WEBSITE}) by ${AUTHOR_NAME} (${AUTHOR_NAME_AR}).\n`;
}
