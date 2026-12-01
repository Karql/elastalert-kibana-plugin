import React from 'react';
import ReactDOM from 'react-dom';
import type { AppMountParameters, CoreStart } from '@kbn/core/public';
import { KibanaContextProvider } from '@kbn/kibana-react-plugin/public';
import { KibanaRenderContextProvider } from '@kbn/react-kibana-context-render';
import { PLUGIN_NAME } from '../common';
import { App } from './components/app';
import { ServicesProvider } from './services';

export const renderApp = (core: CoreStart, { element }: AppMountParameters) => {
  core.chrome.setBreadcrumbs([{ text: PLUGIN_NAME }]);
  core.chrome.docTitle.change(PLUGIN_NAME);

  // KibanaRenderContextProvider: EUI theme (incl. dark mode) and i18n,
  // KibanaContextProvider: uiSettings for the code editor
  ReactDOM.render(
    <KibanaRenderContextProvider {...core}>
      <KibanaContextProvider services={{ uiSettings: core.uiSettings }}>
        <ServicesProvider value={{ http: core.http, notifications: core.notifications }}>
          <App />
        </ServicesProvider>
      </KibanaContextProvider>
    </KibanaRenderContextProvider>,
    element
  );

  return () => ReactDOM.unmountComponentAtNode(element);
};
