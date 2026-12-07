// Avisa as telas que algo mudou na camada de dados para que recarreguem o que
// mostram. Qualquer implementação de repositório chama emitChange depois de gravar.
type Listener = () => void;

const listeners = new Set<Listener>();
let version = 0;

export function emitChange() {
  version += 1;
  listeners.forEach((listener) => listener());
}

export function subscribeChanges(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function dataVersion(): number {
  return version;
}
