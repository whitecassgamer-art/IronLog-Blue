import type { AppSection } from '../types/workout';

interface HeaderProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  onExportJson: () => void;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'log', label: 'บันทึกด่วน' },
  { id: 'chart', label: 'กราฟพัฒนาการ' },
  { id: 'history', label: 'ประวัติย้อนหลัง' },
  { id: 'data', label: 'สำรองข้อมูล' },
];

export function Header({
  activeSection,
  onSelectSection,
  onExportJson,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-[52px] md:h-16 border-b border-[#1E293B] bg-[#090D16]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 md:gap-8 px-4 md:px-6">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectSection('log')}
          className="font-display text-lg md:text-xl font-extrabold tracking-tight text-[#F8FAFC] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded"
        >
          IRONLOG <span className="text-[#3B82F6]">BLUE</span>
        </button>

        {/* Zone 2: Clean single-line text navigation links (Desktop) */}
        <nav aria-label="เมนูหลัก" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded ${
                  isActive ? 'text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#3B82F6]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary contextual CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportJson}
            className="min-h-[38px] md:min-h-[40px] rounded-lg border border-[#1E293B] bg-[#111827] px-3.5 md:px-4 py-2 text-xs md:text-sm font-medium text-[#60A5FA] hover:border-[#3B82F6] hover:bg-[#1E293B]/60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          >
            ส่งออก JSON
          </button>
        </div>
      </div>
    </header>
  );
}
