import { EventPublisher } from '@application/EventPublisher.ts'
import { AgencyRepository } from '@application/repositories/AgencyRepository.ts'
import { BankRepository } from '@application/repositories/BankRepository.ts'
import { CreateAgency } from '@application/usecases/CreateAgency.ts'
import { Bank } from '@domain/entities/Bank.ts'
import Sinon from 'sinon'

import { AgencyRepositoryFake } from '../../mocks/AgencyRepositoryFake.ts'
import { BankRepositoryFake } from '../../mocks/BankRepositoryFake.ts'

let bankRepository: BankRepository
let agencyRepository: AgencyRepository
let sut: CreateAgency
const eventPublisher: EventPublisher = {
  async publishAll() {},
}

beforeEach(() => {
  bankRepository = new BankRepositoryFake()
  agencyRepository = new AgencyRepositoryFake()
  // getBankByIdUsecase = new GetBankById(bankDao)
  sut = new CreateAgency(bankRepository, agencyRepository, eventPublisher)
})

afterEach(() => {
  Sinon.restore()
})

test('Deve criar uma agencia', async () => {
  const fakeCode = `${Math.random()}`.substring(2, 5)
  const bank = Bank.create({
    code: fakeCode,
    name: 'Test name',
    url: 'teste.com',
  })
  const savedBank = await bankRepository.save(bank)
  const inputSut = {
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
  const outputCreate = await sut.execute(inputSut)
  expect(outputCreate.id).toBeTruthy()
  expect(outputCreate.nome).toBe(inputSut.nome)
  expect(outputCreate.numero).toBe(inputSut.numero)
  expect(outputCreate.digito).toBe(inputSut.digito)
  expect(outputCreate.telefone).toBe(inputSut.telefone)
  expect(outputCreate.contato).toBe(inputSut.contato)
  expect(outputCreate.gerente).toBe(inputSut.gerente)
  expect(outputCreate.observacao).toBe(inputSut.observacao)
  expect(outputCreate.banco.id).toBe(savedBank.getBankId())
  expect(outputCreate.banco.nome).toBe(savedBank.getName())
  expect(outputCreate.banco.codigo).toBe(savedBank.getCode())
  expect(outputCreate.banco.url).toBe(savedBank.getUrl())
  const agency = await agencyRepository.findById(outputCreate.id)
  expect(agency?.getBankId()).toBe(savedBank.getBankId())
  expect(agency?.getAgencyId()).toBe(outputCreate.id)
  expect(agency?.getName()).toBe(inputSut.nome)
  expect(agency?.getNumber()).toBe(inputSut.numero)
  expect(agency?.getDigit()).toBe(inputSut.digito)
  expect(agency?.getPhone()).toBe(inputSut.telefone)
  expect(agency?.getContact()).toBe(inputSut.contato)
  expect(agency?.getManager()).toBe(inputSut.gerente)
  expect(agency?.getObs()).toBe(inputSut.observacao)
  await agencyRepository.remove(outputCreate.id)
  await bankRepository.remove(savedBank.getBankId())
})
