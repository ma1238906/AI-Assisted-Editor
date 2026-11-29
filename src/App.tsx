import { useState } from 'react';
import { ChatArea } from './components/Chat/ChatArea';
import { DocumentEditor } from './components/Editor/DocumentEditor';
import { Header } from './components/Editor/Header';
import { SettingsModal } from './components/Settings/SettingsModal';

function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground antialiased selection:bg-primary/20 selection:text-primary">
      {/* Left Panel: Editor */}
      <div className="flex-1 flex flex-col min-w-0 bg-background">
        <Header />
        <div className="flex-1 overflow-hidden">
          <DocumentEditor />
        </div>
      </div>

      {/* Right Panel: Chat */}
      <div className="w-[400px] flex-shrink-0 border-l border-border/40 bg-background hidden md:flex flex-col shadow-[-1px_0_20px_rgba(0,0,0,0.02)] z-10">
        <ChatArea onOpenSettings={() => setIsSettingsOpen(true)} />
      </div>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
