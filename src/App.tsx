import { useState } from "react";
import { Header } from "./components/Header";
import { LearnView } from "./components/LearnView";
import { TestView } from "./components/TestView";
import { useKeySounds } from "./hooks/useKeySounds";
import { useSettings } from "./hooks/useSettings";

export default function App() {
  const { learn } = useSettings();
  const [settingsOpen, setSettingsOpen] = useState(false);
  useKeySounds();

  return (
    <div className="flex min-h-dvh flex-col">
      <Header setSettingsOpen={setSettingsOpen} settingsOpen={settingsOpen} />
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-8">
        {learn ? <LearnView paused={settingsOpen} /> : <TestView paused={settingsOpen} />}
      </main>
      <footer className="flex justify-center gap-3 px-6 py-6 font-semibold text-faint text-xs">
        <span>
          Made by{" "}
          <a className="text-muted hover:text-accent" href="https://afshin.dev" rel="noopener noreferrer" target="_blank">
            Afshin Haghighatnia
          </a>
        </span>
        <span aria-hidden>·</span>
        <a className="text-muted hover:text-accent" href="https://github.com/afshinhaghighat/keystroke" rel="noopener noreferrer" target="_blank">
          Source
        </a>
      </footer>
    </div>
  );
}
