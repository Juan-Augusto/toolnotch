/**
 * @jest-environment node
 */
import { GET as getCep } from '@/app/api/cep/[cep]/route'
import { GET as getCnpj } from '@/app/api/cnpj/[cnpj]/route'
import type { NextRequest } from 'next/server'

const req = new Request('http://localhost/api') as unknown as NextRequest
const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body }) as Response
const fail = (status = 500) => ({ ok: false, status, json: async () => ({}) }) as Response

const fetchMock = jest.fn()
beforeEach(() => {
  fetchMock.mockReset()
  global.fetch = fetchMock as unknown as typeof fetch
})

describe('GET /api/cep/[cep]', () => {
  const call = (cep: string) => getCep(req, { params: Promise.resolve({ cep }) })

  it('400 on bad input without calling upstream', async () => {
    const res = await call('123')
    expect(res.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('200 from BrasilAPI (primary), strips formatting', async () => {
    fetchMock.mockResolvedValueOnce(
      ok({ street: 'Av Paulista', neighborhood: 'Bela Vista', city: 'São Paulo', state: 'sp' }),
    )
    const res = await call('01310-100')
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body).toMatchObject({ cep: '01310-100', uf: 'SP', cidade: 'São Paulo', source: 'brasilapi' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toContain('brasilapi.com.br')
    expect(fetchMock.mock.calls[0][0]).toContain('01310100')
  })

  it('falls back to ViaCEP when primary is not ok', async () => {
    fetchMock
      .mockResolvedValueOnce(fail(404))
      .mockResolvedValueOnce(ok({ logradouro: 'Rua A', bairro: 'B', localidade: 'Rio', uf: 'RJ' }))
    const res = await call('20000000')
    expect(res.status).toBe(200)
    expect((await res.json()).source).toBe('viacep')
    expect(fetchMock.mock.calls[1][0]).toContain('viacep.com.br')
  })

  it('falls back to ViaCEP when primary throws', async () => {
    fetchMock
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(ok({ localidade: 'Rio', uf: 'RJ' }))
    const res = await call('20000000')
    expect(res.status).toBe(200)
    expect((await res.json()).source).toBe('viacep')
  })

  it('404 when both fail', async () => {
    fetchMock.mockRejectedValueOnce(new Error('x')).mockResolvedValueOnce(fail(500))
    const res = await call('20000000')
    expect(res.status).toBe(404)
  })

  it('404 when ViaCEP reports erro', async () => {
    fetchMock.mockResolvedValueOnce(fail(404)).mockResolvedValueOnce(ok({ erro: true }))
    const res = await call('20000000')
    expect(res.status).toBe(404)
  })
})

describe('GET /api/cnpj/[cnpj]', () => {
  const VALID = '11222333000181'
  const call = (cnpj: string) => getCnpj(req, { params: Promise.resolve({ cnpj }) })
  const company = { razao_social: 'ACME LTDA', capital_social: 1000, municipio: 'Sao Paulo', uf: 'SP' }

  it('400 on wrong length', async () => {
    const res = await call('123')
    expect(res.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('400 on invalid check digits', async () => {
    const res = await call('11222333000182')
    expect(res.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('200 from BrasilAPI (primary), accepts formatted input', async () => {
    fetchMock.mockResolvedValueOnce(ok(company))
    const res = await call('11.222.333/0001-81')
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body).toMatchObject({ cnpj: '11.222.333/0001-81', razaoSocial: 'ACME LTDA' })
    expect(fetchMock.mock.calls[0][0]).toContain('brasilapi.com.br')
  })

  it('falls back to MinhaReceita when primary fails', async () => {
    fetchMock.mockResolvedValueOnce(fail(500)).mockResolvedValueOnce(ok(company))
    const res = await call(VALID)
    expect(res.status).toBe(200)
    expect((await res.json()).razaoSocial).toBe('ACME LTDA')
    expect(fetchMock.mock.calls[1][0]).toContain('minhareceita.org')
  })

  it('404 when both fail', async () => {
    fetchMock.mockRejectedValueOnce(new Error('x')).mockResolvedValueOnce(fail(503))
    const res = await call(VALID)
    expect(res.status).toBe(404)
  })
})
