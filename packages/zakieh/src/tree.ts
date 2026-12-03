interface Node {
  dirs: Map<string, Node>;
  files: string[];
}

function emptyNode(): Node {
  return { dirs: new Map(), files: [] };
}

/** Renders paths as a folder tree. `.gitkeep` files are hidden but keep their folder visible. */
export function renderTree(paths: string[], rootLabel: string): string {
  const root = emptyNode();
  for (const p of paths) {
    const parts = p.split('/').filter(Boolean);
    const file = parts.pop();
    if (!file) continue;
    let node = root;
    for (const part of parts) {
      let next = node.dirs.get(part);
      if (!next) {
        next = emptyNode();
        node.dirs.set(part, next);
      }
      node = next;
    }
    if (file !== '.gitkeep') node.files.push(file);
  }

  const out: string[] = [`${rootLabel}/`];
  const walk = (node: Node, prefix: string) => {
    const entries: Array<{ name: string; dir?: Node }> = [
      ...[...node.dirs.keys()].sort().map((name) => ({ name, dir: node.dirs.get(name) })),
      ...[...node.files].sort().map((name) => ({ name })),
    ];
    entries.forEach((entry, i) => {
      const last = i === entries.length - 1;
      out.push(`${prefix}${last ? '└─ ' : '├─ '}${entry.name}${entry.dir ? '/' : ''}`);
      if (entry.dir) walk(entry.dir, prefix + (last ? '   ' : '│  '));
    });
  };
  walk(root, '');
  return out.join('\n');
}
