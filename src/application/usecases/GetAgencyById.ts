import { AgencyRepository } from '@application/repositories/AgencyRepository.ts'
import { BankRepository } from '@application/repositories/BankRepository.ts'

import { UseCase } from './UseCase.ts'

export class GetAgencyById implements UseCase<
  GetAgencyById.Input,
  GetAgencyById.Output
> {
  constructor(
    private bankRepository: BankRepository,
    private agencyRepository: AgencyRepository,
  ) {}

  async execute(input: GetAgencyById.Input): Promise<GetAgencyById.Output> {
    const agency = await this.agencyRepository.findById(input.id)
    if (!agency) throw new Error()
    const bank = await this.bankRepository.findById(agency.getBankId())
    if (!bank) throw new Error()
    const output: GetAgencyById.Output = {
      id: agency.getAgencyId(),
      nome: agency.getName(),
      numero: agency.getNumber(),
      digito: agency.getDigit(),
      contato: agency.getContact(),
      gerente: agency.getManager(),
      telefone: agency.getPhone(),
      observacao: agency.getObs(),
      banco: {
        id: bank.getBankId(),
        codigo: bank.getCode(),
        nome: bank.getName(),
        url: bank.getUrl(),
      },
    }
    return output
  }
}

export namespace GetAgencyById {
  export type Input = {
    id: number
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
