import { getDataConnect } from '@firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';
import { firebaseApp, isFirebaseConfigured } from './firebase';

// Single Data Connect client for the deployed connector (see dataconnect/).
export const isDataConnectConfigured = Boolean(isFirebaseConfigured && firebaseApp);

export const dataConnect = isDataConnectConfigured
  ? getDataConnect(firebaseApp, connectorConfig)
  : null;
