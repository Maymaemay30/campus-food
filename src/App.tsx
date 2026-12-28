/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/ui/Common';
import { LoginScreen } from './components/screens/LoginScreen';
import { AppShell } from './components/layout/AppShell';
import { CustomerHome } from './components/screens/customer/CustomerHome';
import { StallMenuScreen } from './components/screens/customer/StallMenuScreen';
import { PaymentScreen } from './components/screens/customer/PaymentScreen';
import { CustomerQueueScreen } from './components/screens/customer/CustomerQueueScreen';
import { CustomerHistoryScreen } from './components/screens/customer/CustomerHistoryScreen';
import { CustomerWalletScreen } from './components/screens/customer/CustomerWalletScreen';
import { CustomerProfileScreen } from './components/screens/customer/CustomerProfileScreen';
import { MerchantOrdersScreen } from './components/screens/merchant/MerchantOrdersScreen';
import { MerchantMenuStockScreen } from './components/screens/merchant/MerchantMenuStockScreen';
import { MerchantChatScreen } from './components/screens/merchant/MerchantChatScreen';
import { MerchantReportsScreen } from './components/screens/merchant/MerchantReportsScreen';
import { MerchantProfileScreen } from './components/screens/merchant/MerchantProfileScreen';
import { AdminDashboardScreen } from './components/screens/admin/AdminDashboardScreen';

const MainRouter: React.FC = () => {
  const { session, activeCustomerTab, activeMerchantTab } = useApp();

  if (!session) {
    return <LoginScreen />;
  }

  return (
    <AppShell>
      {session.role === 'admin' ? (
        <AdminDashboardScreen />
      ) : session.role === 'merchant' ? (
        <>
          {activeMerchantTab === 'orders' && <MerchantOrdersScreen />}
          {activeMerchantTab === 'menu' && <MerchantMenuStockScreen />}
          {activeMerchantTab === 'chat' && <MerchantChatScreen />}
          {activeMerchantTab === 'reports' && <MerchantReportsScreen />}
          {activeMerchantTab === 'profile' && <MerchantProfileScreen />}
        </>
      ) : (
        <>
          {activeCustomerTab === 'home' && <CustomerHome />}
          {activeCustomerTab === 'stall' && <StallMenuScreen />}
          {activeCustomerTab === 'checkout' && <PaymentScreen />}
          {activeCustomerTab === 'queue' && <CustomerQueueScreen />}
          {activeCustomerTab === 'history' && <CustomerHistoryScreen />}
          {activeCustomerTab === 'wallet' && <CustomerWalletScreen />}
          {activeCustomerTab === 'profile' && <CustomerProfileScreen />}
        </>
      )}
    </AppShell>
  );
};

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  return (
    <AppProvider>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <MainRouter />
      <ToastContainer />
    </AppProvider>
  );
}
