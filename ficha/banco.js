// Banco de dados dentro do celular (IndexedDB). Nada sai do aparelho.
let conexao;
function abrir() {
  conexao ??= new Promise((ok, erro) => {
    const r = indexedDB.open('ficha-servico', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('servicos', { keyPath: 'id' });
      r.result.createObjectStore('fotos'); // chave: "<id do serviço>/<nome da foto>"
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
  });
  return conexao;
}
async function transacao(modo, fn) {
  const db = await abrir();
  return new Promise((ok, erro) => {
    const t = db.transaction(['servicos', 'fotos'], modo);
    const pedido = fn(t.objectStore('servicos'), t.objectStore('fotos'));
    t.oncomplete = () => ok(pedido?.result);
    t.onerror = t.onabort = () => erro(t.error);
  });
}
const faixa = (id) => IDBKeyRange.bound(`${id}/`, `${id}/\uffff`);

export const listar = () => transacao('readonly', (s) => s.getAll());
export const ler = (id) => transacao('readonly', (s) => s.get(id));
export const salvar = (servico) => transacao('readwrite', (s) => s.put(servico));
export const apagar = (id) => transacao('readwrite', (s, f) => { s.delete(id); f.delete(faixa(id)); });
export const lerFoto = (id, nome) => transacao('readonly', (_, f) => f.get(`${id}/${nome}`));
// A foto e a marca "tem foto" entram juntas: ou salva tudo, ou nada.
export const salvarFoto = (servico, nome, foto) => transacao('readwrite', (s, f) => {
  f.put(foto, `${servico.id}/${nome}`); s.put(servico);
});
export const apagarFoto = (servico, nome) => transacao('readwrite', (s, f) => {
  f.delete(`${servico.id}/${nome}`); s.put(servico);
});
