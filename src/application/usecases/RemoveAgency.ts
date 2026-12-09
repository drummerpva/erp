import { AgencyRepository } from '@application/repositories/AgencyRepository.ts'

import { UseCase } from './UseCase.ts'

export class RemoveAgency implements UseCase<
  RemoveAgency.Input,
  RemoveAgency.Output
> {
  constructor(private agencyRepository: AgencyRepository) {}
  async execute(input: RemoveAgency.Input): Promise<void> {
    const agency = await this.agencyRepository.findById(input.id)
    if (!agency) throw new Error()
    await this.agencyRepository.remove(agency.getAgencyId())
  }
}

export namespace RemoveAgency {
  export type Input = {
    id: number
  }
  export type Output = void
}
