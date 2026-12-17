export function linkTarget(v) {
  if (Array.isArray(v)) v = v.flat(Infinity)[0];
  if (typeof v !== 'string') return '';
  const m = v.match(/\[\[([^\]|#]+)/);
  return m ? m[1].trim() : '';
}

export function sanitizeName(s) {
  return String(s)
    .replace(/[\\/:*?"<>|#^\[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+/, '')
    .trim();
}

// Notas abrem em modo leitura (preview); outros tipos (ex.: .base) abrem normalmente.
// Notas do vault sem a pasta de templates (Templates/ e a pasta configurada no plugin Templates/Templater/QuickAdd):
// modelos têm type: project/task/concessao no frontmatter e não podem aparecer em listas, KPIs e seletores.
export function templateFolders(app) {
  const out = new Set(['Templates']);
  try {
    const core = app.internalPlugins && app.internalPlugins.getPluginById && app.internalPlugins.getPluginById('templates');
    const f = core && core.instance && core.instance.options && core.instance.options.folder;
    if (f) out.add(String(f).replace(/^\/+|\/+$/g, ''));
  } catch (e) { /* sem plugin de templates */ }
  try {
    const tp = app.plugins && app.plugins.plugins && app.plugins.plugins['templater-obsidian'];
    const f = tp && tp.settings && tp.settings.templates_folder;
    if (f) out.add(String(f).replace(/^\/+|\/+$/g, ''));
  } catch (e) { /* sem Templater */ }
  out.delete('');
  return [...out];
}

export function isTemplatePath(app, path) {
  return templateFolders(app).some((d) => path === d || path.startsWith(d + '/'));
}

export function vaultNotes(app) {
  const dirs = templateFolders(app);
  return app.vault.getMarkdownFiles().filter((f) => !dirs.some((d) => f.path.startsWith(d + '/')));
}

export function readingState(file) {
  return file && file.extension === 'md' ? { active: true, state: { mode: 'preview' } } : { active: true };
}

// Abre o arquivo e traz a aba para a frente (sem isso a aba reaproveitada fica em segundo plano).
export async function openAndReveal(ws, leaf, file) {
  await leaf.openFile(file, readingState(file));
  ws.setActiveLeaf(leaf, { focus: true });
  if (ws.revealLeaf) await ws.revealLeaf(leaf);
}

export function tagIsUnder(tag, base) { return !!tag && !!base && (tag === base || tag.startsWith(base + '/')); }

export function slugify(s) {
  return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// Escapa marcadores de bloco no início do texto (#, >, -, +, *, 1.) para renderizar só inline.
export function escapeBlockMarkers(t) {
  return t.replace(/^(\s*)(#|>|[-+*](?=\s)|(\d+)([.)])(?=\s))/, (m, sp, tok, num, p) => sp + (num ? num + '\\' + p : '\\' + tok));
}

// Alterna o checkbox da linha, só se o texto atual da linha for o esperado.
export function toggleLineInContent(content, lineNo, expectedRaw) {
  const lines = content.split('\n');
  const cur = lines[lineNo];
  if (cur == null || cur.replace(/\r$/, '') !== String(expectedRaw).replace(/\r$/, '')) return null;
  const m = /^(\s*(?:[-*+]|\d+[.)])\s+\[)([ xX])(\])/.exec(cur);
  if (!m) return null;
  lines[lineNo] = m[1] + (m[2] === ' ' ? 'x' : ' ') + m[3] + cur.slice(m[0].length);
  return lines.join('\n');
}

export function frontmatterEnd(lines) {
  if (lines[0] === '---') {
    const i = lines.indexOf('---', 1);
    if (i > 0) return i + 1;
  }
  return 0;
}

// Adiciona cssclasses: [cls] e o bloco ```blockName``` após o H1. null = nada a fazer.
export function applyPanel(content, cls, blockName) {
  const nl = content.includes('\r\n') ? '\r\n' : '\n';
  const lines = content.split(/\r?\n/);
  let changed = false;
  let fmEnd = frontmatterEnd(lines);
  if (lines[0] === '---' && !fmEnd) return null; // frontmatter sem fechamento: não mexe
  if (!fmEnd) {
    lines.unshift('---', 'cssclasses: [' + cls + ']', '---');
    fmEnd = 3;
    changed = true;
  } else {
    const k = lines.findIndex((l, i) => i > 0 && i < fmEnd - 1 && /^cssclasses\s*:/.test(l));
    if (k < 0) {
      lines.splice(fmEnd - 1, 0, 'cssclasses: [' + cls + ']');
      fmEnd++;
      changed = true;
    } else {
      let last = k;
      while (last + 1 < fmEnd - 1 && (/^\s*-\s/.test(lines[last + 1]) || /^\s+\S/.test(lines[last + 1]))) last++;
      const blockText = lines.slice(k, last + 1).join('\n');
      if (!new RegExp('(^|[^\\w-])' + cls + '($|[^\\w-])').test(blockText)) {
        const val = lines[k].replace(/^cssclasses\s*:\s*/, '').trim();
        if (/^\[.*\]$/.test(val)) lines[k] = lines[k].replace(/\]\s*$/, (val === '[]' ? '' : ', ') + cls + ']');
        else if (val) lines[k] = 'cssclasses: [' + val + ', ' + cls + ']';
        else {
          const prev = lines.slice(k + 1, last + 1).map((l) => /^(\s*)-\s/.exec(l)).filter(Boolean).pop();
          lines.splice(last + 1, 0, (prev ? prev[1] : '  ') + '- ' + cls);
        }
        changed = true;
      }
    }
  }
  const fenceRe = new RegExp('^```' + blockName + '\\s*$');
  if (!lines.some((l) => fenceRe.test(l))) {
    // só ancora no H1 se ele for a primeira linha do corpo; senão o bloco vai para o início do corpo
    let h1 = -1;
    for (let i = fmEnd; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      if (/^#\s+\S/.test(lines[i])) h1 = i;
      break;
    }
    if (h1 >= 0) {
      const block = ['', '```' + blockName, '```'];
      if (lines[h1 + 1] !== undefined && lines[h1 + 1].trim() !== '') block.push('');
      lines.splice(h1 + 1, 0, ...block);
    } else {
      lines.splice(fmEnd, 0, '```' + blockName, '```', '');
    }
    changed = true;
  }
  return changed ? lines.join(nl) : null;
}
