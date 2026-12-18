import { NotFoundError } from '@application/errors/NotFoundError.ts'
import { EventPublisher } from '@application/EventPublisher.ts'
import { AgencyRepository } from '@application/repositories/AgencyRepository.ts'
import { BankRepository } from '@application/repositories/BankRepository.ts'
import { CreateAgency } from '@application/usecases/CreateAgency.ts'
import { UpdateAgency } from '@application/usecases/UpdateAgency.ts'
import { Bank } from '@domain/entities/Bank.ts'

import { AgencyRepositoryFake } from '../../mocks/AgencyRepositoryFake.ts'
import { BankRepositoryFake } from '../../mocks/BankRepositoryFake.ts'

let agencyRepository: AgencyRepository
let bankRepository: BankRepository
let createAgencyUsecase: CreateAgency
let sut: UpdateAgency
const eventPublisher: EventPublisher = {
  async publishAll() {},
}

beforeEach(() => {
  agencyRepository = new AgencyRepositoryFake()
  bankRepository = new BankRepositoryFake()
  createAgencyUsecase = new CreateAgency(
    bankRepository,
    agencyRepository,
    eventPublisher,
  )
  sut = new UpdateAgency(agencyRepository, bankRepository)
})

it('Deve lançar um erro se a agencia não existir', async () => {
  const inputSut = {
    id_agencia: 0,
    nome: '',
    numero: '',
    digito: '',
    telefone: '',
    contato: '',
    gerente: '',
    observacao: '',
  }
  await expect(sut.execute(inputSut)).rejects.toThrow(
    new NotFoundError('Agencia não encontrada'),
  )
})
it('Deve atualizar os dados da agencia', async () => {
  const fakeCode = `${Math.random()}`.substring(2, 5)
  const bank = Bank.create({
    code: fakeCode,
    name: 'Test name',
    url: 'teste.com',
  })
  const savedBank = await bankRepository.save(bank)
  const inputCreate = {
    nome: 'Any name',
    numero: `${Math.random()}`.substring(3, 7),
    digito: `${Math.random()}`.substring(4, 5),
    telefone: '44944332211',
    contato: 'Any contact',
    gerente: 'Any manager',
    observacao: 'Any obs',
    banco: {
      id: savedBank.getBankId(),
    },
  }
  const outputCreate = await createAgencyUsecase.execute(inputCreate)
  expect(outputCreate.id).toBeTruthy()
  const inputSut = {
    id_agencia: outputCreate.id,
    nome: 'Any Changed',
    numero: `${Math.random()}`.substring(3, 7),
    digito: `${Math.random()}`.substring(4, 5),
    telefone: '44988776655',
    contato: 'Any Changed',
    gerente: 'Manager Changed',
    observacao: 'Obs changed',
  }
  const output = await sut.execute(inputSut)
  expect(output.id).toBe(outputCreate.id)
  expect(output.nome).toBe(inputSut.nome)
  expect(output.numero).toBe(inputSut.numero)
  expect(output.digito).toBe(inputSut.digito)
  expect(output.telefone).toBe(inputSut.telefone)
  expect(output.contato).toBe(inputSut.contato)
  expect(output.gerente).toBe(inputSut.gerente)
  expect(output.observacao).toBe(inputSut.observacao)
  expect(output.banco.id).toBe(savedBank.getBankId())
  expect(output.banco.nome).toBe(savedBank.getName())
  expect(output.banco.codigo).toBe(savedBank.getCode())
  expect(output.banco.url).toBe(savedBank.getUrl())
  const agency = await agencyRepository.findById(output.id)
  expect(agency?.getBankId()).toBe(savedBank.getBankId())
  expect(agency?.getAgencyId()).toBe(output.id)
  expect(agency?.getName()).toBe(inputSut.nome)
  expect(agency?.getNumber()).toBe(inputSut.numero)
  expect(agency?.getDigit()).toBe(inputSut.digito)
  expect(agency?.getPhone()).toBe(inputSut.telefone)
  expect(agency?.getContact()).toBe(inputSut.contato)
  expect(agency?.getManager()).toBe(inputSut.gerente)
  expect(agency?.getObs()).toBe(inputSut.observacao)
})
