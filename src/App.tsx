import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Header } from './components/Header';
import { ReleaseComposer } from './components/ReleaseComposer';
import { ReleaseRitual } from './components/ReleaseRitual';
import { SealedVault } from './components/SealedVault';
import {
  auth,
  AuthPopupError,
  getStandaloneUrl,
  normalizeLocalhostOrigin,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import { COPY, detectInitialLanguage, syncLanguageInUrl } from './i18n';
import {
  createAngerEntry,
  deleteAngerEntry,
  subscribeUserEntries,
  updateEntryReflection,
} from './services/entries';
import type { AngerEntry, IntensityLevel, Language, TriggerId, ViewMode } from './types';

interface BannerAlert {
  message: string;
  showBrowserLink?: boolean;
}

export function App() {
  const [lang, setLang] = useState<Language>(detectInitialLanguage);
  const [view, setView] = useState<ViewMode>('release');
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [entries, setEntries] = useState<AngerEntry[]>([]);
  const [entriesLoading, setEntriesLoading] = useState(false);

  // Composer state persists across sign-in popup and view switches
  const [draftContent, setDraftContent] = useState('');
  const [draftIntensity, setDraftIntensity] = useState<IntensityLevel>(3);
  const [draftTrigger, setDraftTrigger] = useState<TriggerId>('husband');
  const [isSealing, setIsSealing] = useState(false);
  const [showRitual, setShowRitual] = useState(false);
  const [affirmationIndex, setAffirmationIndex] = useState(0);

  const [alert, setAlert] = useState<BannerAlert | null>(null);
  const copy = COPY[lang];

  useEffect(() => {
    normalizeLocalhostOrigin();
  }, []);

  useEffect(() => {
    document.title = copy.documentTitle;
    document.documentElement.lang = lang;
  }, [lang, copy.documentTitle]);

  useEffect(() => {
    let unsubEntries: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      if (unsubEntries) {
        unsubEntries();
        unsubEntries = null;
      }
      setUser(nextUser);

      if (!nextUser) {
        setEntries([]);
        setEntriesLoading(false);
        return;
      }

      setEntriesLoading(true);
      unsubEntries = subscribeUserEntries(
        nextUser.uid,
        (nextEntries) => {
          setEntries(nextEntries);
          setEntriesLoading(false);
        },
        () => {
          setEntriesLoading(false);
          setAlert({ message: COPY[lang].loadError });
        },
      );
    });

    return () => {
      if (unsubEntries) {
        unsubEntries();
      }
      unsubAuth();
    };
  }, [lang]);

  const handleChangeLang = useCallback((nextLang: Language) => {
    setLang(nextLang);
    syncLanguageInUrl(nextLang);
  }, []);

  const handleAuthError = useCallback(
    (err: unknown) => {
      if (err instanceof AuthPopupError && err.reason === 'popup_blocked_or_preview') {
        setAlert({
          message: copy.authPopupNotice,
          showBrowserLink: true,
        });
        return;
      }
      setAlert({ message: copy.authGenericError });
    },
    [copy.authGenericError, copy.authPopupNotice],
  );

  const handleSignIn = useCallback(async () => {
    setAlert(null);
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      handleAuthError(err);
    } finally {
      setAuthBusy(false);
    }
  }, [handleAuthError]);

  const handleSignOut = useCallback(async () => {
    setAlert(null);
    setAuthBusy(true);
    try {
      await signOutUser();
    } catch {
      setAlert({ message: copy.authGenericError });
    } finally {
      setAuthBusy(false);
    }
  }, [copy.authGenericError]);

  const handleSealAndRelease = useCallback(async () => {
    setAlert(null);
    let activeUser = auth.currentUser;

    if (!activeUser) {
      setAuthBusy(true);
      try {
        activeUser = await signInWithGoogle();
      } catch (err) {
        handleAuthError(err);
        return;
      } finally {
        setAuthBusy(false);
      }
    }

    setIsSealing(true);
    try {
      await createAngerEntry({
        ownerId: activeUser.uid,
        content: draftContent,
        intensity: draftIntensity,
        trigger: draftTrigger,
      });
      await new Promise((resolve) => window.setTimeout(resolve, 420));
      setDraftContent('');
      setDraftIntensity(3);
      setAffirmationIndex((prev) => prev + 1);
      setShowRitual(true);
    } catch {
      setAlert({ message: copy.saveError });
    } finally {
      setIsSealing(false);
    }
  }, [copy.saveError, draftContent, draftIntensity, draftTrigger, handleAuthError]);

  const handleSaveReflection = useCallback(
    async (entryId: string, reflection: string) => {
      setAlert(null);
      try {
        await updateEntryReflection(entryId, reflection);
      } catch {
        setAlert({ message: copy.reflectionError });
        throw new Error('reflection_save_failed');
      }
    },
    [copy.reflectionError],
  );

  const handleDeleteEntry = useCallback(
    async (entryId: string) => {
      setAlert(null);
      try {
        await deleteAngerEntry(entryId);
      } catch {
        setAlert({ message: copy.deleteError });
      }
    },
    [copy.deleteError],
  );

  const handleChangeView = useCallback((nextView: ViewMode) => {
    setView(nextView);
    if (nextView === 'release') {
      setShowRitual(false);
    }
  }, []);

  return (
    <div className="app-shell">
      <Header
        lang={lang}
        copy={copy}
        view={view}
        vaultCount={entries.length}
        user={user}
        authBusy={authBusy}
        onChangeLang={handleChangeLang}
        onChangeView={handleChangeView}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {alert && (
        <div className="alert-banner" role="alert">
          <div className="alert-body">
            <span>{alert.message}</span>
            {alert.showBrowserLink && (
              <a
                id="open-in-browser-link"
                className="alert-link"
                href={getStandaloneUrl()}
                target="_blank"
                rel="noopener noreferrer"
              >
                {copy.openInBrowser}
              </a>
            )}
          </div>
          <button
            id="dismiss-alert-btn"
            type="button"
            className="alert-dismiss"
            onClick={() => setAlert(null)}
          >
            {copy.dismiss}
          </button>
        </div>
      )}

      <main className="main-content">
        {view === 'release' ? (
          showRitual ? (
            <ReleaseRitual
              copy={copy}
              affirmationIndex={affirmationIndex}
              onWriteAnother={() => setShowRitual(false)}
              onVisitVault={() => {
                setShowRitual(false);
                setView('vault');
              }}
            />
          ) : (
            <ReleaseComposer
              copy={copy}
              content={draftContent}
              intensity={draftIntensity}
              trigger={draftTrigger}
              isSignedIn={Boolean(user)}
              isSealing={isSealing}
              onChangeContent={setDraftContent}
              onChangeIntensity={setDraftIntensity}
              onChangeTrigger={setDraftTrigger}
              onSubmit={handleSealAndRelease}
            />
          )
        ) : (
          <SealedVault
            lang={lang}
            copy={copy}
            isSignedIn={Boolean(user)}
            loading={entriesLoading}
            entries={entries}
            authBusy={authBusy}
            onSignIn={handleSignIn}
            onGoToRelease={() => {
              setShowRitual(false);
              setView('release');
            }}
            onSaveReflection={handleSaveReflection}
            onDelete={handleDeleteEntry}
          />
        )}
      </main>

      <footer className="site-footer">{copy.footerNote}</footer>
    </div>
  );
}
export default App;
