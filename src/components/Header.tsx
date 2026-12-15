import { useSettings } from "../hooks/useSettings";
import { Logo } from "./Logo";
import { SettingsMenu } from "./SettingsMenu";
import { Switch } from "./Switch";

export function Header({ settingsOpen, setSettingsOpen }: { settingsOpen: boolean; setSettingsOpen: (v: boolean) => void }) {
  const s = useSettings();
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-5">
      <a aria-label="Keystroke home" href="/">
        <Logo />
      </a>
      <div className="flex items-center gap-2">
        <div className="rounded-full bg-surface ring-1 ring-line">
          <Switch checked={s.learn} label="Learn touch typing" onChange={(learn) => s.update({ learn })} />
        </div>
        <div className="relative">
          <button
            aria-expanded={settingsOpen}
            aria-label="Settings"
            className="grid size-10 place-items-center rounded-full bg-surface text-muted ring-1 ring-line hover:text-ink"
            onClick={() => setSettingsOpen(!settingsOpen)}
            type="button"
          >
            <svg aria-hidden fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeWidth="2" viewBox="0 0 24 24" width="18">
              <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
              <circle cx="16" cy="7" r="2" />
              <circle cx="10" cy="17" r="2" />
            </svg>
          </button>
          <SettingsMenu onClose={() => setSettingsOpen(false)} open={settingsOpen} />
        </div>
      </div>
    </header>
  );
}
