import { AgencyRepository } from '@application/repositories/AgencyRepository.ts'
import { BankRepository } from '@application/repositories/BankRepository.ts'

import { UseCase } from './UseCase.ts'

export class GetAgencyList implements UseCase<
  GetAgencyList.Input,
  GetAgencyList.Output
> {
  constructor(
    private agencyRepository: AgencyRepository,
    private bankRepository: BankRepository,
  ) {}

  async execute(): Promise<GetAgencyList.Output> {
    const agencyList = await this.agencyRepository.list()
    const output: GetAgencyList.Output = []
    for (const agency of agencyList) {
      const bank = await this.bankRepository.findById(agency.getBankId())
      if (!bank) continue
      output.push({
        id: agency.getAgencyId(),
        nome: agency.getName(),
        numero: agency.getNumber(),
        digito: agency.getDigit(),
        telefone: agency.getPhone(),
        gerente: agency.getManager(),
        contato: agency.getContact(),
        observacao: agency.getObs(),
        banco: {
          id: bank.getBankId(),
          nome: bank.getName(),
          codigo: bank.getCode(),
          url: bank.getUrl(),
        },
      })
    }
    return output
  }
}

export namespace GetAgencyList {
  export type Input = any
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
  }[]
  type BankDTO = {
    id: number
    nome: string
    codigo: string
    url: string
  }
}
