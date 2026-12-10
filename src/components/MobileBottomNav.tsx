import { BarChart3, Clock, Database, Dumbbell } from 'lucide-react';
import type { AppSection } from '../types/workout';

interface MobileBottomNavProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
}

const MOBILE_TABS: { id: AppSection; label: string; icon: typeof Dumbbell }[] = [
  { id: 'log', label: 'บันทึก', icon: Dumbbell },
  { id: 'chart', label: 'กราฟ', icon: BarChart3 },
  { id: 'history', label: 'ประวัติ', icon: Clock },
  { id: 'data', label: 'ข้อมูล', icon: Database },
];

export function MobileBottomNav({ activeSection, onSelectSection }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="แถบนำทางมือถือ"
      className="fixed bottom-0 left-0 right-0 z-40 h-14 border-t border-[#1E293B] bg-[#090D16]/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-full grid-cols-4 items-center">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectSection(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B82F6] ${
                isActive ? 'text-[#60A5FA]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="text-[11px] font-medium leading-none">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
