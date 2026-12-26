import { inject, type InjectionKey } from 'vue'
import type { Services } from '../application/Mission'

export const servicesKey: InjectionKey<Services> = Symbol('services')

export function useServices(): Services {
  const services = inject(servicesKey)
  if (!services) throw new Error('Services non fournis')
  return services
}
