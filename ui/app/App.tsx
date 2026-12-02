import React, { useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Page, AppHeader } from '@dynatrace/strato-components/layouts';
import { Switch } from '@dynatrace/strato-components/forms';
import { AiOpsJourney } from './pages/AiOpsJourney';
import { ExecutiveDashboard } from './pages/ExecutiveDashboard';
import { LiveDataContext, useLiveData } from './data/useLiveData';

export function App() {
  const { pathname } = useLocation();
  const [liveEnabled, setLiveEnabled] = useState(false);
  const live = useLiveData(liveEnabled);

  return (
    <LiveDataContext.Provider value={live}>
      <Page>
        <Page.Header>
          <AppHeader>
            <AppHeader.Navigation>
              <AppHeader.Logo appName="Octo Ops Dashboard" />
              <AppHeader.NavigationItem as={Link} to="/journey" isSelected={pathname.startsWith('/journey')}>
                AI Ops Journey
              </AppHeader.NavigationItem>
              <AppHeader.NavigationItem as={Link} to="/executive" isSelected={pathname.startsWith('/executive')}>
                Executive Overview
              </AppHeader.NavigationItem>
            </AppHeader.Navigation>
            <AppHeader.ActionItems>
              <div className="octo-live-toggle" title="Overlay real Grail data (services, hosts, problems) where available">
                <Switch value={liveEnabled} onChange={setLiveEnabled}>
                  Live data {live.loading ? '…' : ''}
                </Switch>
              </div>
            </AppHeader.ActionItems>
          </AppHeader>
        </Page.Header>
        <Page.Main>
          <Routes>
            <Route path="/journey" element={<AiOpsJourney />} />
            <Route path="/executive" element={<ExecutiveDashboard />} />
            <Route path="*" element={<Navigate to="/journey" replace />} />
          </Routes>
        </Page.Main>
      </Page>
    </LiveDataContext.Provider>
  );
}
