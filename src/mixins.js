// Copia os métodos de classes "mixin" para o protótipo alvo (divide classes grandes em arquivos por assunto).
export function applyMixins(target, ...mixins) {
  for (const m of mixins) {
    for (const k of Object.getOwnPropertyNames(m.prototype)) {
      if (k === 'constructor') continue;
      if (Object.prototype.hasOwnProperty.call(target.prototype, k)) throw new Error(`applyMixins: ${k} já existe em ${target.name}`);
      Object.defineProperty(target.prototype, k, Object.getOwnPropertyDescriptor(m.prototype, k));
    }
  }
  return target;
}
