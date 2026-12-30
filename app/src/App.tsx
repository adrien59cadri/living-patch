import { freshStart } from './lib/gameStorage';
import { HashRouter, Link, Navigate, Routes, Route } from 'react-router-dom';
import { UpdateBanner } from './components/UpdateBanner';
import { Suspense, lazy, useState, useEffect } from 'react';
import HomePage from './pages/HomePage';
import SpeciesPage from './pages/SpeciesPage';
import DetailPage from './pages/DetailPage';
import NeighborListView from './pages/NeighborListView';
import LearnPage from './pages/LearnPage';
import SettingsPage from './pages/SettingsPage';
import LifeListPage from './pages/LifeListPage';
import PlantPage from './pages/PlantPage';
import { UserPreferencesProvider } from './stores/userPreferences';
import { usePacksStore } from './stores/packs';
import { useCurrentLifeListIds } from './hooks/useCurrentLifeListIds';
import { useDataset } from './hooks/useDataset';
import { areaLabel } from './lib/labels';
import { regionsOf } from './lib/occurrences';

// Loaded on demand: most visits never open the full diagram
const RelationshipDiagramPage = lazy(async () => {
  const module = await import('./pages/RelationshipDiagramPage');
  return { default: module.RelationshipDiagramPage };
});

const RealLifePage = lazy(() => import('./pages/RealLifePage'));
const ToolsPage = lazy(() => import('./pages/ToolsPage'));
const PlayMenuPage = lazy(() => import('./pages/PlayMenuPage'));
const ReplayPage = lazy(() => import('./pages/ReplayPage'));
const PlayPage = lazy(() => import('./pages/PlayPage'));
const HowToPlayPage = lazy(() => import('./pages/HowToPlayPage'));
const CampaignPage = lazy(() => import('./pages/CampaignPage'));
const StoryCampaignPage = lazy(() => import('./pages/CampaignPage').then(module => ({ default: module.StoryCampaignPage })));
const RecordsPage = lazy(() => import('./pages/RecordsPage'));
const MapPage = lazy(() => import('./pages/MapPage'));

function RegionNames() {
  const { species } = useDataset();
  const regions = [...new Set(species.flatMap(regionsOf))];
  return <span className="text-stone-500 text-xs hidden sm:inline">{regions.map(areaLabel).join(' + ')}</span>;
}

// Run once before any game reads its save, including on a direct play link.
const changedGames = freshStart();

export default function App() {
  const [notice, setNotice] = useState(changedGames);
  const isInitialized = usePacksStore(s => s.isInitialized);
  useCurrentLifeListIds();

  useEffect(() => {
    usePacksStore.getState().initializePacks();
  }, []);

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen text-stone-500 text-sm">
        🌿 Loading packs...
      </div>
    );
  }

  return (
    <UserPreferencesProvider>
      <HashRouter>
        <Routes>
          <Route path="/diagram" element={<Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading diagram...</div>}><RelationshipDiagramPage /></Suspense>} />
          <Route
            path="*"
            element={
              <div className="min-h-screen bg-stone-50 text-stone-800">
                <header className="bg-white border-b border-stone-200 sticky top-0 z-10">
                  <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Link
                        to="/"
                        className="text-base font-semibold text-emerald-700 hover:text-emerald-900 no-underline"
                      >
                        🌿{' '}<span className="sr-only sm:not-sr-only">LivingPatch</span>
                      </Link>
                      <RegionNames />
                    </div>
                    <nav aria-label="Main" className="flex items-center gap-3 whitespace-nowrap sm:gap-4">
                      <Link
                        to="/species"
                        className="text-sm text-stone-600 hover:text-emerald-700 no-underline"
                      >
                        Species
                      </Link>
                      <Link
                        to="/play"
                        className="text-sm text-stone-600 hover:text-emerald-700 no-underline"
                      >
                        Play
                      </Link>
                      <Link
                        to="/plant"
                        className="text-sm text-stone-600 hover:text-emerald-700 no-underline"
                      >
                        Plant
                      </Link>
                      <Link
                        to="/life-list"
                        className="text-sm text-stone-600 hover:text-emerald-700 no-underline"
                      >
                        Life List
                      </Link>
                      <Link
                        to="/learn"
                        className="text-sm text-stone-600 hover:text-emerald-700 no-underline"
                      >
                        Learn
                      </Link>
                      <Link
                        to="/settings"
                        className="text-sm text-stone-600 hover:text-emerald-700 no-underline"
                      >
                        <span aria-hidden="true" className="sm:hidden">⚙️</span>
                        <span className="sr-only sm:not-sr-only">Settings</span>
                      </Link>
                    </nav>
                  </div>
                </header>
                <UpdateBanner />
                <main className="max-w-3xl mx-auto px-4 py-6">
                  {notice && <section role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
                    <h2 className="font-bold">A fresh start for Build a Patch</h2>
                    <p className="my-2">This one-time update cleared older Long, Let them come and campaign games and world progress. Older game and map codes no longer work.</p>
                    <p>Your sightings, Life List, settings, achievements, best scores, daily patch and streak are safe. New saves keep their rules.</p>
                    <div className="mt-3 flex flex-wrap gap-4">
                      <Link className="rounded-lg bg-emerald-800 px-3 py-2 font-semibold text-white" to="/play" onClick={() => setNotice(false)}>Start a new patch</Link>
                      <button onClick={() => setNotice(false)}>Dismiss</button>
                    </div>
                  </section>}
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/species" element={<SpeciesPage />} />
                    <Route path="/life-list" element={<LifeListPage />} />
                    <Route path="/plant" element={<PlantPage />} />
                    <Route path="/play" element={<Suspense fallback={<p className="text-sm text-stone-500">Loading…</p>}><PlayMenuPage /></Suspense>} />
                    <Route path="/play/reef" element={<Navigate replace to="/play/world/northeast_pa?place=oyster_reef" />} />
                    <Route path="/play/replay" element={<Suspense fallback={<p>Loading…</p>}><ReplayPage /></Suspense>} />
                    <Route path="/play/today" element={<Suspense fallback={<p className="text-sm text-stone-500">Loading…</p>}><PlayPage mode="day" /></Suspense>} />
                    <Route path="/play/practice" element={<Suspense fallback={<p className="text-sm text-stone-500">Loading…</p>}><PlayPage mode="day" isPractice /></Suspense>} />
                    <Route path="/play/long/:place?" element={<Suspense fallback={<p className="text-sm text-stone-500">Loading…</p>}><PlayPage mode="long" /></Suspense>} />
                    <Route path="/play/world/:region?" element={<Suspense fallback={<p className="text-sm text-stone-500">Loading…</p>}><MapPage /></Suspense>} />
                    <Route path="/play/world/:region/:place" element={<Suspense fallback={<p className="text-sm text-stone-500">Loading…</p>}><PlayPage mode="wild" /></Suspense>} />
                    <Route path="/play/map" element={<Suspense fallback={null}><MapPage legacy /></Suspense>} />
                    <Route path="/play/records" element={<Suspense fallback={<p className="text-sm text-stone-500">Loading…</p>}><RecordsPage /></Suspense>} />
                    <Route path="/play/story" element={<Suspense fallback={<p className="text-sm text-stone-500">Loading…</p>}><CampaignPage /></Suspense>} />
                    <Route path="/play/story-map" element={<Suspense fallback={<p className="text-sm text-stone-500">Loading…</p>}><StoryCampaignPage /></Suspense>} />
                    <Route path="/play/campaign" element={<Navigate to="/play/story" replace />} />
                    <Route path="/play/how" element={<Suspense fallback={<p className="text-sm text-stone-500">Loading…</p>}><HowToPlayPage /></Suspense>} />
                    <Route path="/real" element={<Suspense fallback={<p className="text-sm text-stone-500">Loading…</p>}><RealLifePage /></Suspense>} />
                    <Route path="/tools" element={<Suspense fallback={<p className="text-sm text-stone-500">Loading…</p>}><ToolsPage /></Suspense>} />
                    <Route path="/learn" element={<LearnPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    <Route path="/species/:id" element={<DetailPage />} />
                    <Route path="/species/:id/neighbors/:category" element={<NeighborListView />} />
                  </Routes>
                </main>
              </div>
            }
          />
        </Routes>
      </HashRouter>
    </UserPreferencesProvider>
  );
}
