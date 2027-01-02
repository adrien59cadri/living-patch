import { Link } from 'react-router-dom';
import { TRIALS } from '../lib/trials';
import { LEVELS, LEVEL_IDS } from '../lib/level';
import { worldLevel } from '../lib/gameStorage';
import { clearRecords, hasRecords } from '../lib/recordStore';
import { useRef, useState } from 'react';
import { useUserPreferences } from '../hooks/useUserPreferences';
import { usePacksStore } from '../stores/packs';
import { useLifeListStore } from '../stores/lifeList';
import { formatBytes } from '../lib/labels';
import { LANGUAGES, keysOf } from '../../../pack-tools/lib/vocabulary';
import { reloadLatest } from '../lib/reloadLatest';
import type { LifeListEntry, Sighting, EcologicalStatusMode } from '../types';

const SPECIES_VIEW_MODES: { value: EcologicalStatusMode; label: string; description: string }[] = [
  {
    value: 'all',
    label: 'All species',
    description: 'Show every species regardless of origin or ecological status.',
  },
  {
    value: 'native_only',
    label: 'Native only',
    description: 'Pre-select native and native bully species in the ecological filter.',
  },
  {
    value: 'non_native_invasive',
    label: 'Non-native & invasive',
    description: 'Pre-select introduced and invasive species in the ecological filter.',
  },
];

interface BackupFile {
  entries: LifeListEntry[];
  sightings: Sighting[];
  exportedAt: string;
  version: number;
}

function isValidBackup(data: unknown): data is BackupFile {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  if (!Array.isArray(d.entries) || !Array.isArray(d.sightings)) return false;
  for (const e of d.entries) {
    if (!e || typeof (e as Record<string, unknown>).speciesId !== 'string') return false;
    if (typeof (e as Record<string, unknown>).tier !== 'string') return false;
  }
  for (const s of d.sightings) {
    if (!s || typeof (s as Record<string, unknown>).id !== 'string') return false;
    if (typeof (s as Record<string, unknown>).speciesId !== 'string') return false;
    if (typeof (s as Record<string, unknown>).date !== 'string') return false;
  }
  return true;
}

function useBackup() {
  const { entries, sightings, restoreFromBackup } = useLifeListStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingBackup, setPendingBackup] = useState<BackupFile | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);
  const isEmpty = entries.length === 0 && sightings.length === 0;

  function handleExport() {
    const backup: BackupFile = {
      entries,
      sightings,
      exportedAt: new Date().toISOString(),
      version: 1,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `living-patch-life-list-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setImportError(null);
    setImportSuccess(false);
    setPendingBackup(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed: unknown = JSON.parse(ev.target?.result as string);
        if (!isValidBackup(parsed)) {
          setImportError('Invalid backup file: missing or malformed entries/sightings.');
          return;
        }
        setPendingBackup(parsed);
      } catch {
        setImportError('Could not parse the file. Make sure it is a valid JSON backup.');
      }
    };
    reader.readAsText(file);
    // Reset input so same file can be re-selected
    e.target.value = '';
  }

  function handleConfirmImport() {
    if (!pendingBackup) return;
    restoreFromBackup(pendingBackup.entries, pendingBackup.sightings);
    setPendingBackup(null);
    setImportSuccess(true);
  }

  function handleCancelImport() {
    setPendingBackup(null);
    setImportError(null);
  }

  return { entries, sightings, isEmpty, fileInputRef, pendingBackup, importError, importSuccess, setImportError, setImportSuccess, handleExport, handleFileChange, handleConfirmImport, handleCancelImport };
}

function AppVersion() {
  const [reload, setReload] = useState<'idle' | 'busy' | 'failed'>('idle');
  function handleReload() {
    setReload('busy');
    reloadLatest().catch(() => setReload('failed'));
  }
  return (
    <>
      {/* App version: the single-file build has nothing newer to fetch */}
      {import.meta.env.VITE_SINGLE_FILE !== 'true' && <section className="bg-white rounded-lg border border-stone-200 p-6">
        <h2 className="text-xl font-semibold text-emerald-900 mb-1">App Version</h2>
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-stone-600">
            Missing new species or features? Reload to get the newest version. Your life list, scores and settings are kept.
          </p>
          <button
            onClick={handleReload}
            disabled={reload === 'busy'}
            className="shrink-0 px-4 py-2 rounded-lg font-medium text-sm transition-colors bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-stone-200 disabled:text-stone-400"
          >
            {reload === 'busy' ? 'Reloading…' : 'Reload app'}
          </button>
        </div>
        {reload === 'failed' && (
          <p className="text-sm text-red-600 mt-3">Couldn’t reach the server. Check your connection and try again.</p>
        )}
      </section>}
    </>
  );
}

function SpeciesView() {
  const { preferences, setPreferences } = useUserPreferences();
  return (
    <>
      {/* Species View */}
      <section className="bg-white rounded-lg border border-stone-200 p-6">
        <h2 className="text-xl font-semibold text-emerald-900 mb-1">Species View</h2>
        <p className="text-sm text-stone-600 mb-4">
          Set which species appear by default in the list based on ecological status. You can still adjust the filter per session.
        </p>
        <div className="flex flex-col gap-3">
          {SPECIES_VIEW_MODES.map(({ value, label, description }) => {
            const isActive = preferences.ecologicalStatusMode === value;
            return (
              <button
                key={value}
                onClick={() => setPreferences({ ...preferences, ecologicalStatusMode: value })}
                className={[
                  'text-left px-4 py-3 rounded-lg border transition-colors',
                  isActive
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-stone-700 border-stone-200 hover:border-emerald-300 hover:bg-emerald-50',
                ].join(' ')}
              >
                <p className={`font-medium text-sm ${isActive ? 'text-white' : 'text-stone-800'}`}>
                  {label}
                </p>
                <p className={`text-xs mt-0.5 ${isActive ? 'text-emerald-100' : 'text-stone-500'}`}>
                  {description}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}

function SpeciesLanguage() {
  const { preferences, setPreferences } = useUserPreferences();
  return (
    <>
      {/* Language of the species texts */}
      <section className="bg-white rounded-lg border border-stone-200 p-6">
        <h2 className="text-xl font-semibold text-emerald-900 mb-1">Species names and texts</h2>
        <p id="species-language" className="text-sm text-stone-600 mb-4">
          French is used where we have it, and English everywhere else. Menus and game messages are in English for now.
        </p>
        <div className="flex gap-2" role="group" aria-label="Language of species names and texts" aria-describedby="species-language">
          {keysOf(LANGUAGES).map(lang => (
            <button
              key={lang}
              lang={lang}
              onClick={() => setPreferences({ ...preferences, speciesLanguage: lang })}
              aria-pressed={preferences.speciesLanguage === lang}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                preferences.speciesLanguage === lang ? 'bg-emerald-700 text-white' : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
              }`}
            >
              {LANGUAGES[lang].label}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function KeyRelations() {
  const { preferences, setPreferences } = useUserPreferences();
  const handleThumbnailToggle = () => {
    setPreferences({ ...preferences, showThumbnailsInList: !preferences.showThumbnailsInList });
  };
  return (
    <>
      {/* Key Relations Settings */}
      <section className="bg-white rounded-lg border border-stone-200 p-6">
        <h2 className="text-xl font-semibold text-emerald-900 mb-4">Key Relations</h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <label className="font-medium text-stone-800">
                Show thumbnails in species list
              </label>
              <p className="text-sm text-stone-600 mt-1">
                Display species images on the left side of each species tile in the list view
              </p>
            </div>
            <button
              onClick={handleThumbnailToggle}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                preferences.showThumbnailsInList
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-stone-200 text-stone-600 hover:bg-stone-300'
              }`}
            >
              {preferences.showThumbnailsInList ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

function GameSettings() {
  const { preferences, setPreferences } = useUserPreferences();
  const atLevel = worldLevel();
  const [clearing, setClearing] = useState<'idle' | 'asking' | 'done'>('idle');
  return (
    <>
      {/* How hard new long games are, and what stays of them */}
      <section aria-label="Game" className="bg-white rounded-lg border border-stone-200 p-6">
        <h2 className="text-xl font-semibold text-emerald-900 mb-1">Game</h2>
        <h3 className="font-medium text-stone-800">Difficulty</h3>
        <p id="difficulty" className="text-sm text-stone-600 mb-3">For new long games, and for a world you have not begun yet. Games you are playing stay as they are. {atLevel && `Your world is ${LEVELS[atLevel].name}. To change that, restart the world.`}</p>
        <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label="Difficulty" aria-describedby="difficulty">
          {LEVEL_IDS.map(id => (
            <button
              key={id}
              onClick={() => setPreferences({ ...preferences, level: id })}
              aria-pressed={preferences.level === id}
              className={`rounded-lg border px-4 py-3 text-left text-sm transition-colors ${preferences.level === id ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-stone-300 bg-white text-stone-700 hover:bg-emerald-50'}`}
            >
              <span className="block font-medium">{LEVELS[id].icon} {LEVELS[id].name}</span>
              <span className="mt-0.5 block text-xs">{LEVELS[id].about}</span>
            </button>
          ))}
        </div>
        <label className="mt-6 flex items-center gap-3 font-medium">
          <input type="checkbox" checked={!!preferences.showDevelopment} onChange={e => setPreferences({ ...preferences, showDevelopment: e.target.checked })} />
          Show places in development on the map
        </label>
        <p className="mt-1 text-sm text-stone-600">Saved places stay available. New daily patches use published places only.</p>
        <h3 className="mt-6 font-medium text-stone-800">All places open</h3>
        <div className="flex items-center justify-between gap-4">
          <p id="all-places" className="text-sm text-stone-600">In your world, what grows in one patch opens other places. Turn this on to play any place from the start. This does not change which places are in development.</p>
          <button
            onClick={() => setPreferences({ ...preferences, allPlaces: !preferences.allPlaces })}
            aria-pressed={preferences.allPlaces}
            aria-label={`All places open: ${preferences.allPlaces ? 'on' : 'off'}`}
            aria-describedby="all-places"
            className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium ${preferences.allPlaces ? 'bg-emerald-700 text-white hover:bg-emerald-800' : 'bg-stone-200 text-stone-700 hover:bg-stone-300'}`}
          >{preferences.allPlaces ? 'On' : 'Off'}</button>
        </div>
        <h3 className="mt-6 font-medium text-stone-800">Achievements</h3>
        {clearing === 'asking' ? (
          <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm">
            <p role="status"><strong>Clear every high score and first?</strong> They can’t be brought back. Your patches and life list stay.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => setClearing('idle')} className="rounded-lg bg-stone-200 px-4 py-2 font-medium text-stone-700 hover:bg-stone-300">Keep them</button>
              <button onClick={() => { clearRecords(); setClearing('done'); }} className="rounded-lg bg-red-700 px-4 py-2 font-medium text-white hover:bg-red-800">Clear achievements</button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-4">
            <p role="status" className="text-sm text-stone-600">{clearing === 'done' ? 'Cleared.' : hasRecords() ? 'High scores and firsts stay when you start a patch or the map over. This is the only way to clear them.' : 'You have none yet. They come from long games.'}</p>
            <button onClick={() => setClearing('asking')} disabled={!hasRecords()} className="shrink-0 rounded-lg bg-stone-200 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-300 disabled:text-stone-500">Clear…</button>
          </div>
        )}
      </section>
    </>
  );
}

function GameTrials() {
  const { preferences, setPreferences } = useUserPreferences();
  return (
    <>
      {/* Trying things out */}
      <section className="bg-white rounded-lg border border-stone-200 p-6">
        <h2 className="text-xl font-semibold text-emerald-900 mb-4">Game (beta)</h2>
        <div className="space-y-4">
          {TRIALS.map(({ key, name, about }) => (
            <div key={key} className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <p className="font-medium text-stone-800">{name}</p>
                <p id={key} className="text-sm text-stone-600 mt-1">{about}</p>
              </div>
              <button
                onClick={() => setPreferences({ ...preferences, [key]: !preferences[key] })}
                aria-pressed={preferences[key]}
                aria-label={`${name}: ${preferences[key] ? 'on' : 'off'}`}
                aria-describedby={key}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                  preferences[key] ? 'bg-emerald-700 text-white hover:bg-emerald-800' : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                }`}
              >
                {preferences[key] ? 'On' : 'Off'}
              </button>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function LifeListBackup() {
  const { entries, sightings, isEmpty, fileInputRef, pendingBackup, importError, importSuccess, setImportError, setImportSuccess, handleExport, handleFileChange, handleConfirmImport, handleCancelImport } = useBackup();
  return (
    <>
      {/* Life List Backup & Restore */}
      <section className="bg-white rounded-lg border border-stone-200 p-6">
        <h2 className="text-xl font-semibold text-emerald-900 mb-1">Life List Backup</h2>
        <p className="text-sm text-stone-600 mb-6">
          Export your sightings and familiarity tiers to a JSON file, or restore from a previous backup.
        </p>

        <div className="space-y-4">
          {/* Export */}
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="font-medium text-stone-800">Export</p>
              <p className="text-sm text-stone-600 mt-1">
                Download your life list as a JSON file
                {!isEmpty && ` (${entries.length} species, ${sightings.length} sighting${sightings.length !== 1 ? 's' : ''})`}
              </p>
            </div>
            <button
              onClick={handleExport}
              disabled={isEmpty}
              className="px-4 py-2 rounded-lg font-medium text-sm transition-colors bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed"
            >
              Export
            </button>
          </div>

          {/* Import */}
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="font-medium text-stone-800">Import</p>
              <p className="text-sm text-stone-600 mt-1">
                Restore from a previously exported backup file
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              onClick={() => {
                setImportError(null);
                setImportSuccess(false);
                fileInputRef.current?.click();
              }}
              className="px-4 py-2 rounded-lg font-medium text-sm transition-colors bg-stone-200 text-stone-700 hover:bg-stone-300 ml-4 shrink-0"
            >
              Import from file
            </button>
          </div>

          {/* Pending confirmation */}
          {pendingBackup && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 space-y-3">
              <p className="text-sm text-amber-900 font-medium">
                Ready to restore: {pendingBackup.entries.length} species entr{pendingBackup.entries.length !== 1 ? 'ies' : 'y'},{' '}
                {pendingBackup.sightings.length} sighting{pendingBackup.sightings.length !== 1 ? 's' : ''}.
              </p>
              <p className="text-xs text-amber-700">
                This will replace your current life list. This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleConfirmImport}
                  className="px-4 py-2 rounded-lg font-medium text-sm bg-amber-600 text-white hover:bg-amber-700 transition-colors"
                >
                  Confirm restore
                </button>
                <button
                  onClick={handleCancelImport}
                  className="px-4 py-2 rounded-lg font-medium text-sm bg-stone-200 text-stone-700 hover:bg-stone-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Success */}
          {importSuccess && (
            <p className="text-sm text-emerald-700 font-medium">
              Life list restored successfully.
            </p>
          )}

          {/* Error */}
          {importError && (
            <p className="text-sm text-red-600">{importError}</p>
          )}
        </div>
      </section>
    </>
  );
}

function DataPacks() {
  const { manifest, enabledPackIds, loadingPackIds, errorPackIds, togglePack, retryPack } = usePacksStore();
  return (
    <>
      {/* Data Packs Section */}
      <section className="bg-white rounded-lg border border-stone-200 p-6">
        <h2 className="text-xl font-semibold text-emerald-900 mb-1">Data Packs</h2>
        <p className="text-stone-600 mb-6">
          {manifest.length} pack{manifest.length !== 1 ? 's' : ''} available.
          Enabled packs are loaded into memory; only <strong>0-base</strong> loads by default.
        </p>

        <div className="grid gap-4">
          {manifest.map((entry) => {
            const isEnabled = enabledPackIds.includes(entry.id);
            const isLoading = loadingPackIds.includes(entry.id);
            const hasError = errorPackIds.includes(entry.id);

            return (
              <div
                key={entry.id}
                className={[
                  'rounded-lg border p-4 transition-all relative',
                  isEnabled && !isLoading
                    ? 'bg-stone-50 border-stone-200 hover:shadow-sm'
                    : 'bg-stone-50 border-stone-100 opacity-60',
                ].join(' ')}
              >
                {isLoading && (
                  <div className="absolute inset-0 bg-white/70 flex items-center justify-center rounded-lg z-10">
                    <span className="text-sm text-stone-500 animate-pulse">Loading pack…</span>
                  </div>
                )}

                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-emerald-900">{entry.id}</h3>
                    <p className="text-xs text-stone-500 mt-1">v{entry.version}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium px-2 py-1 rounded ${
                      entry.status === 'published'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {entry.status || 'published'}
                    </span>
                    <button
                      onClick={() => { void togglePack(entry.id); }}
                      disabled={isLoading}
                      aria-label={isEnabled ? `Disable ${entry.id}` : `Enable ${entry.id}`}
                      className={[
                        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 disabled:cursor-not-allowed',
                        isEnabled ? 'bg-emerald-500' : 'bg-stone-300',
                      ].join(' ')}
                    >
                      <span
                        className={[
                          'inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform',
                          isEnabled ? 'translate-x-6' : 'translate-x-1',
                        ].join(' ')}
                      />
                    </button>
                  </div>
                </div>

                {entry.description && (
                  <p className="text-sm text-stone-600 mb-3">{entry.description}</p>
                )}

                {hasError && (
                  <div className="mb-3 flex items-center gap-3 text-sm text-red-600 bg-red-50 rounded px-3 py-2">
                    <span>Failed to load pack.</span>
                    <button
                      onClick={() => { void retryPack(entry.id); }}
                      className="underline hover:no-underline text-red-700 font-medium"
                    >
                      Retry
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 text-xs text-stone-600">
                  {entry.speciesCount > 0 && (
                    <div><span className="font-medium text-emerald-700">{entry.speciesCount}</span> species</div>
                  )}
                  {entry.groupCount > 0 && (
                    <div><span className="font-medium text-emerald-700">{entry.groupCount}</span> taxonomic group{entry.groupCount !== 1 ? 's' : ''}</div>
                  )}
                  {entry.interactionCount > 0 && (
                    <div><span className="font-medium text-emerald-700">{entry.interactionCount}</span> interaction{entry.interactionCount !== 1 ? 's' : ''}</div>
                  )}
                  {entry.relationsCount > 0 && (
                    <div><span className="font-medium text-emerald-700">{entry.relationsCount}</span> relation{entry.relationsCount !== 1 ? 's' : ''}</div>
                  )}
                  {entry.bytes && <div><span className="font-medium text-emerald-700">{formatBytes(entry.bytes)}</span></div>}
                </div>

                <div className="mt-3 pt-3 border-t border-stone-200 text-xs text-stone-500">
                  <p>Author: {entry.author}</p>
                  <p>Created: {new Date(entry.createdDate).toLocaleDateString()}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-6 text-emerald-900">Settings</h1>
      </div>
      <Link to="/credits" className="inline-block py-2 font-medium text-emerald-800 underline">Credits</Link>
      <AppVersion />
      <SpeciesView />
      <SpeciesLanguage />
      <KeyRelations />
      <GameSettings />
      <GameTrials />
      <LifeListBackup />
      <DataPacks />
    </div>
  );
}
