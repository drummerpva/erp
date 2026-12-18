import { NotFoundError } from '@application/errors/NotFoundError.ts'
import { AgencyRepository } from '@application/repositories/AgencyRepository.ts'
import { BankRepository } from '@application/repositories/BankRepository.ts'

import { UseCase } from './UseCase.ts'

export class UpdateAgency implements UseCase<
  UpdateAgency.Input,
  UpdateAgency.Output
> {
  constructor(
    private agencyRepository: AgencyRepository,
    private bankRepository: BankRepository,
  ) {}

  async execute(input: UpdateAgency.Input): Promise<UpdateAgency.Output> {
    const agency = await this.agencyRepository.findById(input.id_agencia)
    if (!agency) throw new NotFoundError(UpdateAgency.Errors.NotFountError)
    agency.setName(input.nome ?? agency.getName())
    agency.setNumber(input.numero ?? agency.getNumber())
    agency.setDigit(input.digito ?? agency.getDigit())
    agency.setPhone(input.telefone ?? agency.getPhone())
    agency.setContact(input.contato ?? agency.getContact())
    agency.setManager(input.gerente ?? agency.getManager())
    agency.setObs(input.observacao ?? agency.getObs())
    await this.agencyRepository.update(agency)
    const bank = await this.bankRepository.findById(agency.getBankId())
    return {
      id: agency.getAgencyId(),
      nome: agency.getName(),
      numero: agency.getNumber(),
      digito: agency.getDigit(),
      telefone: agency.getPhone(),
      gerente: agency.getManager(),
      contato: agency.getContact(),
      observacao: agency.getObs(),
      banco: {
        id: bank!.getBankId(),
        nome: bank!.getName(),
        codigo: bank!.getCode(),
        url: bank!.getUrl(),
      },
    }
  }
}

export namespace UpdateAgency {
  export enum Errors {
    NotFountError = 'Agencia não encontrada',
  }
  export type Input = {
    id_agencia: number
    nome?: string
    numero?: string
    digito?: string
    telefone?: string
    contato?: string
    gerente?: string
    observacao?: string
  }
  export type Output = {
    id: number
    nome: string
    numero: string
    digito: string
    telefone: string
    gerente: string
    contato: string
    observacao: string
    banco: BankDTO
  }
  type BankDTO = {
    id: number
    nome: string
    codigo: string
    url: string
  }
}
