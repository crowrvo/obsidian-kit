import * as obsidian from 'obsidian';

export function safeColor(c) { return /^#[0-9a-f]{3,8}$/i.test(String(c || '')) ? c : ''; }

// Copia para a área de transferência; plano B para webviews sem a API de clipboard.
export async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; }
  } catch (e) { /* tenta o plano B */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return !!ok;
  } catch (e) { return false; }
}

export class PromptModal extends obsidian.Modal {
  constructor(app, title, placeholder, onSubmit, opts = {}) {
    super(app);
    if (this.modalEl) this.modalEl.addClass(opts.cls || 'kit-modal');
    this.okText = opts.okText || 'Adicionar';
    this.title = title;
    this.placeholder = placeholder;
    this.onSubmit = onSubmit;
    this.value = '';
  }

  onOpen() {
    const el = this.contentEl;
    el.empty();
    this.titleEl.setText(this.title);
    new obsidian.Setting(el).addText((t) => {
      t.setPlaceholder(this.placeholder).onChange((v) => { this.value = v; });
      t.inputEl.style.width = '100%';
      t.inputEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) this.submit(); });
      window.setTimeout(() => t.inputEl.focus(), 50);
    });
    new obsidian.Setting(el)
      .addButton((b) => b.setButtonText(this.okText).setCta().onClick(() => this.submit()))
      .addButton((b) => b.setButtonText('Cancelar').onClick(() => this.close()));
  }

  async submit() {
    if (this.busy) return;
    if (!this.value.trim()) { new obsidian.Notice('Digite um texto.'); return; }
    this.busy = true;
    const ok = await this.onSubmit(this.value);
    this.busy = false;
    if (ok) this.close();
  }

  onClose() { this.contentEl.empty(); }
}
