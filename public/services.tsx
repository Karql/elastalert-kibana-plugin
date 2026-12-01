import { createContext, useContext } from 'react';
import type { HttpSetup, NotificationsStart } from '@kbn/core/public';

/** Kibana services used by the app components */
export interface Services {
  http: HttpSetup;
  notifications: NotificationsStart;
}

const ServicesContext = createContext<Services | null>(null);

export const ServicesProvider = ServicesContext.Provider;

export function useServices(): Services {
  const services = useContext(ServicesContext);

  if (!services) {
    throw new Error('useServices() must be used inside <ServicesProvider>');
  }

  return services;
}
