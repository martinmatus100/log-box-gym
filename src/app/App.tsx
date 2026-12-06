import { useEffect, useState } from 'react';
import { Dumbbell, BarChart3, List, Zap } from 'lucide-react';
import { TrainingPage } from '../features/training';
import { RoutinesPage } from '../features/routines';
import { StatsPage } from '../features/stats';
import { PowerPage } from '../features/power';
import { useStore } from '../store/useStore';
import { t } from '../i18n';

type Tab = 'training' | 'routines' | 'power' | 'stats';

function BottomNav({ 
  activeTab, 
  onTabChange 
}: { 
  activeTab: Tab; 
  onTabChange: (tab: Tab) => void;
}) {
  const tabs: { id: Tab; label: string; icon: JSX.Element }[] = [
    { id: 'power', label: t('Power'), icon: <Zap className="w-5 h-5" /> },
    { id: 'training', label: t('Train'), icon: <Dumbbell className="w-5 h-5" /> },
    { id: 'routines', label: t('Routines'), icon: <List className="w-5 h-5" /> },
    { id: 'stats', label: t('Stats'), icon: <BarChart3 className="w-5 h-5" /> },
  ];
  
  return (
    <nav data-testid="bottom-nav" className="fixed bottom-0 left-0 right-0 bg-bg-surface border-t border-border-subtle z-50">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              data-testid={`tab-${tab.id}`}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 px-4 py-2 transition-all duration-150 touch-target ${isActive ? 'text-accent' : 'text-text-secondary'}`}
            >
              {tab.icon}
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function Header() {
  const theme = useStore((s) => s.settings.theme ?? 'bardock');
  const updateSettings = useStore((s) => s.updateSettings);
  const next = theme === 'bardock' ? 'vegeta' : 'bardock';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <header data-testid="app-header" className="fixed top-0 left-0 right-0 bg-bg-deep/95 backdrop-blur-sm border-b border-accent/40 z-50">
      <div className="flex items-center justify-between h-14 px-4 max-w-lg mx-auto">
        <div className="flex items-center gap-2">
          {/* Logo "mira + pesa", amarillo como todo lo que se ve a través del lente */}
          <svg viewBox="0 0 64 64" aria-hidden="true" className="w-8 h-8 text-accent drop-shadow-[0_0_4px_rgb(var(--accent)/0.6)]" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="square">
            <path d="M6 18V6h12M46 6h12v12M58 46v12H46M18 58H6V46M32 2v6M32 56v6M22 32h20" />
            <g fill="currentColor" stroke="none">
              <rect x="16" y="22" width="5" height="20" />
              <rect x="43" y="22" width="5" height="20" />
              <rect x="10" y="26" width="4" height="12" />
              <rect x="50" y="26" width="4" height="12" />
            </g>
          </svg>
          <h1 className="text-base font-bold text-text-primary">Log Box Gym</h1>
        </div>
        <button
          data-testid="theme-toggle"
          onClick={() => updateSettings({ theme: next })}
          aria-label={t('Switch to %1 scouter', next === 'bardock' ? t('green (Bardock)') : t('pink (Vegeta)'))}
          className="touch-target flex items-center gap-2 px-3 border border-accent/60 text-accent font-display text-xs uppercase tracking-widest active:scale-95"
        >
          <span className="w-2.5 h-2.5 rounded-[50%] bg-accent animate-pulse" />
          {theme}
        </button>
      </div>
    </header>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('power');

  const renderContent = () => {
    switch (activeTab) {
      case 'training':
        return <TrainingPage />;
      case 'routines':
        return <RoutinesPage />;
      case 'power':
        return <PowerPage />;
      case 'stats':
        return <StatsPage />;
      default:
        return <TrainingPage />;
    }
  };
  
  return (
    // Sin fondo propio: el body ya lo tiene y así se ven el brillo del lente y el radar
    <div className="min-h-screen">
      <Header />
      
      <main className="pt-14 pb-20 min-h-screen">
        <div className="max-w-lg mx-auto">
          {renderContent()}
        </div>
      </main>
      
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}