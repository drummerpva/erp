import { EventPublisher } from '@application/EventPublisher.ts'
import { AgencyRepository } from '@application/repositories/AgencyRepository.ts'
import { BankRepository } from '@application/repositories/BankRepository.ts'
import { CreateAgency } from '@application/usecases/CreateAgency.ts'
import { GetAgencyList } from '@application/usecases/GetAgencyList.ts'
import { Bank } from '@domain/entities/Bank.ts'
import Sinon from 'sinon'

import { AgencyRepositoryFake } from '../../mocks/AgencyRepositoryFake.ts'
import { BankRepositoryFake } from '../../mocks/BankRepositoryFake.ts'

let bankRepository: BankRepository
let agencyRepository: AgencyRepository
let createAgencyUsecase: CreateAgency
let sut: GetAgencyList
const eventPublisher: EventPublisher = {
  async publishAll() {},
}

beforeEach(() => {
  bankRepository = new BankRepositoryFake()
  agencyRepository = new AgencyRepositoryFake()
  createAgencyUsecase = new CreateAgency(
    bankRepository,
    agencyRepository,
    eventPublisher,
  )
  sut = new GetAgencyList(agencyRepository, bankRepository)
})

afterEach(() => {
  Sinon.restore()
})

test('Deve retornar a lista de agencias', async () => {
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
  const savedAgency = await agencyRepository.findById(outputCreate.id)
  expect(savedAgency).toBeTruthy()
  const agencyList = await sut.execute()
  expect(agencyList).toBeInstanceOf(Array)
  expect(agencyList.length).toBeGreaterThanOrEqual(1)
  const agency = agencyList.find(
    (agencyData) => (agencyData.id = outputCreate.id),
  )
  expect(agency).toBeTruthy()
  expect(agency?.nome).toBe(inputCreate.nome)
  expect(agency?.numero).toBe(inputCreate.numero)
  expect(agency?.digito).toBe(inputCreate.digito)
  expect(agency?.telefone).toBe(inputCreate.telefone)
  expect(agency?.contato).toBe(inputCreate.contato)
  expect(agency?.gerente).toBe(inputCreate.gerente)
  expect(agency?.observacao).toBe(inputCreate.observacao)
  expect(agency?.banco.id).toBe(savedBank.getBankId())
  expect(agency?.banco.nome).toBe(savedBank.getName())
  expect(agency?.banco.codigo).toBe(savedBank.getCode())
  expect(agency?.banco.url).toBe(savedBank.getUrl())
  await agencyRepository.remove(outputCreate.id)
  await bankRepository.remove(savedBank.getBankId())
})
