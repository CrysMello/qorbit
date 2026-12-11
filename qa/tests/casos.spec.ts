import { test, expect } from '../fixtures';

const unique = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

test('CT-CASOS-001 criar válido', async ({ userApi }) => {
  const nome = unique('CT valido');
  const response = await userApi.post('/api/casos', {
    data: {
      nome,
      modulo: 'casos',
      descricao: 'Caso criado pelo Playwright',
      urlAlvo: 'http://localhost:18080/',
      steps: [
        { acao: 'NAVEGAR', valorEntrada: 'http://localhost:18080/auth/login', resultadoEsperado: 'Login exibido' },
        { acao: 'VALIDAR', nomeLogicoElemento: 'loginBtn', resultadoEsperado: 'Botão existente' },
      ],
    },
  });
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.status).toBe('ATIVO');
  expect(body.codigo).toMatch(/^CT-\d{2,}$/);
  expect(body.steps.map((step: any) => step.numeroStep)).toEqual([1, 2]);
  expect(body.steps.every((step: any) => Boolean(step.descricaoGherkin))).toBeTruthy();
});

test('CT-CASOS-002 nome ausente, vazio e só espaços', async ({ userApi }) => {
  for (const nome of [undefined, '', '   ']) {
    const data: Record<string, unknown> = { modulo: 'casos' };
    if (nome !== undefined) data.nome = nome;
    const response = await userApi.post('/api/casos', { data });
    expect(response.status()).toBe(400);
    expect((await response.json()).erro).toBe('Nome é obrigatório');
  }
});

test('CT-CASOS-003 códigos não repetidos após exclusão', async ({ userApi }) => {
  const create = async (nome: string) =>
    userApi.post('/api/casos', { data: { nome, modulo: 'CasosCodigo', steps: [] } });

  const a = await (await create(unique('A'))).json();
  const bResponse = await create(unique('B'));
  expect(bResponse.status()).toBe(200);
  const b = await bResponse.json();

  const deleted = await userApi.delete(`/api/casos/${a.id}`);
  expect(deleted.status()).toBe(204);

  const cResponse = await create(unique('C'));
  expect(cResponse.status()).toBe(200);
  const c = await cResponse.json();
  expect(c.codigo).not.toBe(b.codigo);
});

test('CT-CASOS-004 buscar inexistente', async ({ userApi }) => {
  const response = await userApi.get('/api/casos/999999999');
  expect(response.status()).toBe(404);
});

test('CT-CASOS-005 atualização parcial e renumeração', async ({ userApi }) => {
  const createdResponse = await userApi.post('/api/casos', {
    data: {
      nome: unique('Atualizar'),
      modulo: 'Original',
      descricao: 'Descrição original',
      urlAlvo: 'https://example.com',
      steps: [{ acao: 'VALIDAR', nomeLogicoElemento: 'old', resultadoEsperado: 'old' }],
    },
  });
  expect(createdResponse.status()).toBe(200);
  const created = await createdResponse.json();

  const updatedResponse = await userApi.put(`/api/casos/${created.id}`, {
    data: {
      descricao: 'Descrição alterada',
      steps: [
        { acao: 'NAVEGAR', valorEntrada: 'https://example.com', resultadoEsperado: 'Página abriu' },
        { acao: 'CLICAR', nomeLogicoElemento: 'novoBotao', resultadoEsperado: 'Ação concluída' },
      ],
    },
  });
  expect(updatedResponse.status()).toBe(200);
  const updated = await updatedResponse.json();
  expect(updated.nome).toBe(created.nome);
  expect(updated.modulo).toBe(created.modulo);
  expect(updated.urlAlvo).toBe(created.urlAlvo);
  expect(updated.descricao).toBe('Descrição alterada');
  expect(updated.steps.map((step: any) => step.numeroStep)).toEqual([1, 2]);
});

test('CT-CASOS-006 excluir e confirmar inexistência', async ({ userApi }) => {
  const created = await (await userApi.post('/api/casos', {
    data: { nome: unique('Excluir'), modulo: 'casos', steps: [] },
  })).json();

  expect((await userApi.delete(`/api/casos/${created.id}`)).status()).toBe(204);
  expect((await userApi.get(`/api/casos/${created.id}`)).status()).toBe(404);
});

test('CT-CASOS-007 filtros busca e módulo ignoram caixa', async ({ userApi }) => {
  const marker = unique('BUSCAMIX');
  const modulo = unique('ModuloMix');
  const created = await (await userApi.post('/api/casos', {
    data: { nome: marker, modulo, steps: [] },
  })).json();

  const search = await userApi.get(`/api/casos?busca=${encodeURIComponent(marker.toLowerCase())}`);
  expect(search.status()).toBe(200);
  expect((await search.json()).some((item: any) => item.id === created.id)).toBeTruthy();

  const module = await userApi.get(`/api/casos?modulo=${encodeURIComponent(modulo.toUpperCase())}`);
  expect(module.status()).toBe(200);
  expect((await module.json()).some((item: any) => item.id === created.id)).toBeTruthy();
});

test('CT-CASOS-008 descrição com 501 caracteres não retorna 500', async ({ userApi }) => {
  const response = await userApi.post('/api/casos', {
    data: { nome: unique('Descricao limite'), modulo: 'casos', descricao: 'x'.repeat(501), steps: [] },
  });
  expect(response.status()).not.toBe(500);
});

test('CT-CASOS-009 isolamento entre usuário comum e admin', async ({ userApi, adminApi }) => {
  const createdResponse = await userApi.post('/api/casos', {
    data: { nome: unique('Privado'), modulo: 'isolamento', descricao: 'Somente usuário comum', steps: [] },
  });
  expect(createdResponse.status()).toBe(200);
  const created = await createdResponse.json();

  expect((await adminApi.get(`/api/casos/${created.id}`)).status()).toBe(404);
  expect((await adminApi.put(`/api/casos/${created.id}`, {
    data: { nome: 'Tentativa admin', descricao: 'Alteração proibida' },
  })).status()).toBe(404);

  const deleteStatus = (await adminApi.delete(`/api/casos/${created.id}`)).status();
  expect([403, 404]).toContain(deleteStatus);
  expect((await userApi.get(`/api/casos/${created.id}`)).status()).toBe(200);
});
