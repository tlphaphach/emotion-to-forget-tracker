import type { User } from 'firebase/auth';
import type { LocalizedCopy } from '../i18n';
import type { Language, ViewMode } from '../types';

interface HeaderProps {
  lang: Language;
  copy: LocalizedCopy;
  view: ViewMode;
  vaultCount: number;
  user: User | null;
  authBusy: boolean;
  onChangeLang: (lang: Language) => void;
  onChangeView: (view: ViewMode) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Header({
  lang,
  copy,
  view,
  vaultCount,
  user,
  authBusy,
  onChangeLang,
  onChangeView,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const displayLabel = user?.displayName || user?.email || '';
  const initial = displayLabel.trim().charAt(0).toUpperCase() || '•';

  return (
    <header className="site-header">
      <div className="header-top">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 3C8.6 8.3 5 11.4 5 16a7 7 0 0 0 14 0c0-4.6-3.6-7.7-7-13Z"
                fill="#fdf8f2"
                fillOpacity="0.94"
              />
              <circle cx="12" cy="16.2" r="2.6" fill="#73907c" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-title">{copy.appTitle}</span>
            <span className="brand-subtitle">{copy.appSubtitle}</span>
          </div>
        </div>

        <div className="header-controls">
          <div className="lang-toggle" role="group" aria-label={copy.langToggleAriaLabel}>
            <button
              id="lang-en-btn"
              type="button"
              className={`lang-btn${lang === 'en' ? ' is-active' : ''}`}
              aria-pressed={lang === 'en'}
              onClick={() => onChangeLang('en')}
            >
              EN
            </button>
            <button
              id="lang-vi-btn"
              type="button"
              className={`lang-btn${lang === 'vi' ? ' is-active' : ''}`}
              aria-pressed={lang === 'vi'}
              onClick={() => onChangeLang('vi')}
            >
              VI
            </button>
          </div>

          <div className="auth-cluster">
            {user ? (
              <>
                <div className="user-chip" title={copy.signedInAs(displayLabel)}>
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      className="user-avatar"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="user-avatar" aria-hidden="true">
                      {initial}
                    </span>
                  )}
                  <span className="user-name">{displayLabel}</span>
                </div>
                <button
                  id="sign-out-btn"
                  type="button"
                  className="btn-secondary"
                  disabled={authBusy}
                  onClick={onSignOut}
                >
                  {copy.signOut}
                </button>
              </>
            ) : (
              <button
                id="header-sign-in-btn"
                type="button"
                className="btn-secondary"
                disabled={authBusy}
                onClick={onSignIn}
              >
                {authBusy ? copy.signingIn : copy.signIn}
              </button>
            )}
          </div>
        </div>
      </div>

      <nav className="header-nav" aria-label={copy.navAriaLabel}>
        <button
          id="nav-release-btn"
          type="button"
          className={`nav-tab${view === 'release' ? ' is-active' : ''}`}
          aria-current={view === 'release' ? 'page' : undefined}
          onClick={() => onChangeView('release')}
        >
          {copy.navRelease}
        </button>
        <button
          id="nav-vault-btn"
          type="button"
          className={`nav-tab${view === 'vault' ? ' is-active' : ''}`}
          aria-current={view === 'vault' ? 'page' : undefined}
          onClick={() => onChangeView('vault')}
        >
          <span>{copy.navVault}</span>
          {user && vaultCount > 0 && <span className="nav-count">{vaultCount}</span>}
        </button>
      </nav>
    </header>
  );
}
