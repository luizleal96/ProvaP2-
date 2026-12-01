const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');

async function request(path, options = {}) {
  if (!API_URL) {
    throw new Error('Configure EXPO_PUBLIC_API_URL no arquivo .env do app.');
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Nao foi possivel conectar a API. Verifique a rede e o endereco configurado.');
  }

  const body = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    throw new Error(body?.error || 'A solicitação não foi concluída. Tente novamente.');
  }
  return body;
}

export const api = {
  listarProdutos: () => request('/api/produtos'),
  criarProduto: (produto) =>
    request('/api/produtos', {
      method: 'POST',
      body: JSON.stringify(produto),
    }),
  excluirProduto: (id) =>
    request(`/api/produtos/${id}`, {
      method: 'DELETE',
    }),
};
