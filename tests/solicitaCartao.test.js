// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

// Informe o número do grupo:
const grupo = 'GRUPO 01';

// Informe os nomes completos dos integrantes:
const integrantes = [
  'FELIPE PEREIRA DE SOUZA SILVA',
  'JOSE IVAN SIMAO DA SILVA',
  'JOSLEY VINICIUS BASTOS DA SILVA',
  'LIVIA MARIA DE OLIVEIRA FERREIRA',
  'RENATA DO NASCIMENTO GONÇALVES'
];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(', ')}`);

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

jest.mock('../src/consultaCliente');

const { consultarInadimplencia } = require('../src/consultaCliente');
const { solicitarCartao } = require('../src/solicitaCartao');

const nome = 'Maria Silva';
const cpf = '12345678900';

beforeEach(() => {
  jest.resetAllMocks();
  consultarInadimplencia.mockReturnValue(false);
});

// ==========================================
// A. VALIDAÇÃO DA IDADE
// ==========================================

describe('A. Validação da idade', () => {
  test('01 - Rejeita idade inferior a 18 anos', () => {
    expect(() => solicitarCartao(nome, 17, cpf, 3000)).toThrow(
      'Idade inválida'
    );
  });

  test('02 - Rejeita idade não inteira', () => {
    expect(() => solicitarCartao(nome, 18.5, cpf, 3000)).toThrow(
      'Idade inválida'
    );
  });

  test('03 - Não consulta inadimplência quando a idade é inválida', () => {
    expect(() => solicitarCartao(nome, 17, cpf, 3000)).toThrow(
      'Idade inválida'
    );

    expect(() => solicitarCartao(nome, 20.5, cpf, 3000)).toThrow(
      'Idade inválida'
    );

    expect(consultarInadimplencia).not.toHaveBeenCalled();
  });

  test('04 - Permite prosseguir com idade igual a 18 anos', () => {
    const resultado = solicitarCartao(nome, 18, cpf, 3000);

    expect(consultarInadimplencia).toHaveBeenCalledTimes(1);

    expect(resultado).toEqual({
      nome: nome,
      modalidade: 'Padrão',
      limite: 1500,
      motivo: 'Solicitação aprovada'
    });
  });
});

// ==========================================
// B. CONSULTA DE INADIMPLÊNCIA
// ==========================================

describe('B. Consulta de inadimplência', () => {
  test('05 - Reprova cliente inadimplente', () => {
    consultarInadimplencia.mockReturnValue(true);

    const resultado = solicitarCartao(nome, 30, cpf, 3000);

    expect(resultado).toEqual({
      nome: nome,
      modalidade: 'Não aprovado',
      limite: 0,
      motivo: 'Cliente possui inadimplência'
    });
  });

  test('06 - Encaminha corretamente o CPF para a consulta', () => {
    solicitarCartao(nome, 30, cpf, 3000);

    expect(consultarInadimplencia).toHaveBeenCalledWith(cpf);
    expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
  });

  test('07 - Reprova inadimplente mesmo com renda Premium', () => {
    consultarInadimplencia.mockReturnValue(true);

    const resultado = solicitarCartao(nome, 30, cpf, 10000);

    expect(resultado).toEqual({
      nome: nome,
      modalidade: 'Não aprovado',
      limite: 0,
      motivo: 'Cliente possui inadimplência'
    });
  });
});

// ==========================================
// C. ANÁLISE DA RENDA
// ==========================================

describe('C. Análise da renda', () => {
  test('08 - Reprova adimplente com renda inferior a 1500', () => {
    const resultado = solicitarCartao(nome, 30, cpf, 1499.99);

    expect(resultado).toEqual({
      nome: nome,
      modalidade: 'Não aprovado',
      limite: 0,
      motivo: 'Renda insuficiente'
    });
  });

  test('09 - Aprova cartão Padrão com renda igual a 1500', () => {
    const resultado = solicitarCartao(nome, 30, cpf, 1500);

    expect(resultado).toEqual({
      nome: nome,
      modalidade: 'Padrão',
      limite: 1500,
      motivo: 'Solicitação aprovada'
    });
  });

  test('10 - Aprova cartão Padrão com renda de 4999,99', () => {
    const resultado = solicitarCartao(nome, 30, cpf, 4999.99);

    expect(resultado).toEqual({
      nome: nome,
      modalidade: 'Padrão',
      limite: 1500,
      motivo: 'Solicitação aprovada'
    });
  });

  test('11 - Aprova cartão Premium com renda igual a 5000', () => {
    const resultado = solicitarCartao(nome, 30, cpf, 5000);

    expect(resultado).toEqual({
      nome: nome,
      modalidade: 'Premium',
      limite: 10000,
      motivo: 'Solicitação aprovada'
    });
  });

  test('12 - Aprova cartão Premium com renda superior a 5000', () => {
    const resultado = solicitarCartao(nome, 30, cpf, 8000);

    expect(resultado).toEqual({
      nome: nome,
      modalidade: 'Premium',
      limite: 10000,
      motivo: 'Solicitação aprovada'
    });
  });
});

// ==========================================
// D. RETORNO DA FUNÇÃO
// ==========================================

describe('D. Retorno da função', () => {
  test('13 - Retorna os quatro campos obrigatórios', () => {
    const resultado = solicitarCartao(nome, 30, cpf, 3000);

    expect(resultado).toHaveProperty('nome', nome);
    expect(resultado).toHaveProperty('modalidade', 'Padrão');
    expect(resultado).toHaveProperty('limite', 1500);
    expect(resultado).toHaveProperty('motivo', 'Solicitação aprovada');

    expect(Object.keys(resultado)).toHaveLength(4);
  });

  test('14 - Remove espaços no início e no final do nome', () => {
    const resultado = solicitarCartao('   Maria Silva   ', 30, cpf, 3000);

    expect(resultado.nome).toBe('Maria Silva');
  });
});
