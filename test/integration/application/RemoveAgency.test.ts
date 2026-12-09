import { EventPublisher } from '@application/EventPublisher.ts'
import { AgencyRepository } from '@application/repositories/AgencyRepository.ts'
import { BankRepository } from '@application/repositories/BankRepository.ts'
import { CreateAgency } from '@application/usecases/CreateAgency.ts'
import { RemoveAgency } from '@application/usecases/RemoveAgency.ts'
import { Bank } from '@domain/entities/Bank.ts'
import Sinon from 'sinon'

import { AgencyRepositoryFake } from '../../mocks/AgencyRepositoryFake.ts'
import { BankRepositoryFake } from '../../mocks/BankRepositoryFake.ts'

let bankRepository: BankRepository
let agencyRepository: AgencyRepository
let createAgencyUsecase: CreateAgency
let sut: RemoveAgency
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
  sut = new RemoveAgency(agencyRepository)
})

afterEach(() => {
  Sinon.restore()
})

test('Deve remover uma agencia', async () => {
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
  const agency = await agencyRepository.findById(outputCreate.id)
  expect(agency).toBeTruthy()
  const inputSut = {
    id: outputCreate.id,
  }
  await sut.execute(inputSut)
  const agencyRemoved = await agencyRepository.findById(outputCreate.id)
  expect(agencyRemoved).toBeFalsy()
  await agencyRepository.remove(outputCreate.id)
  await bankRepository.remove(savedBank.getBankId())
})
