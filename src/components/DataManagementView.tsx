import { useRef, useState, type ChangeEvent } from 'react';
import { Check, Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import { validateBackupPayload } from '../utils/analytics';
import type { BackupPayload } from '../types/workout';

interface DataManagementViewProps {
  logCount: number;
  customExerciseCount: number;
  onClearAll: () => void;
  onExportJson: () => void;
  onImportBackup: (payload: BackupPayload) => void;
}

export function DataManagementView({
  logCount,
  customExerciseCount,
  onClearAll,
  onExportJson,
  onImportBackup,
}: DataManagementViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validated = validateBackupPayload(parsed);
      if (!validated.ok) {
        setStatusMessage({ type: 'error', text: validated.error });
      } else {
        onImportBackup(validated.data);
        setStatusMessage({
          type: 'success',
          text: `นำเข้าข้อมูลสำเร็จ ${validated.data.logs.length} รายการ และท่าที่เพิ่มเอง ${validated.data.customExercises.length} ท่า`,
        });
      }
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'ไม่สามารถอ่านไฟล์ได้ กรุณาเลือกไฟล์ .json ที่ส่งออกจาก IRONLOG BLUE',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleExportClick = () => {
    onExportJson();
    setStatusMessage({
      type: 'success',
      text: 'ส่งออกไฟล์สำรองข้อมูล (.json) เรียบร้อยแล้ว',
    });
  };

  const handleConfirmClear = () => {
    onClearAll();
    setConfirmClear(false);
    setStatusMessage({
      type: 'success',
      text: 'ล้างรายการบันทึกทั้งหมดเรียบร้อยแล้ว',
    });
  };

  return (
    <section
      aria-labelledby="data-management-heading"
      className="rounded-xl border border-[#1E293B] bg-[#111827] divide-y divide-[#1E293B]"
    >
      {/* Overview Header */}
      <div className="p-5 sm:p-6">
        <h2 id="data-management-heading" className="font-display text-xl font-bold text-[#F8FAFC]">
          จัดการและสำรองข้อมูล
        </h2>
        <p className="mt-1 text-sm text-[#94A3B8]">
          ข้อมูลทั้งหมดถูกจัดเก็บอัตโนมัติในเบราว์เซอร์ (LocalStorage) ไม่หายเมื่อรีเฟรชหน้าเว็บ
        </p>

        <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm tabular-nums">
          <div>
            <span className="text-[#94A3B8]">บันทึกการฝึกทั้งหมด: </span>
            <span className="font-mono font-bold text-[#60A5FA]">{logCount.toLocaleString('th-TH')}</span>{' '}
            <span className="text-[#94A3B8]">รายการ</span>
          </div>
          <div>
            <span className="text-[#94A3B8]">ท่าเล่นที่เพิ่มเอง: </span>
            <span className="font-mono font-bold text-[#F8FAFC]">{customExerciseCount}</span>{' '}
            <span className="text-[#94A3B8]">ท่า</span>
          </div>
        </div>

        {statusMessage && (
          <p
            role={statusMessage.type === 'error' ? 'alert' : 'status'}
            className={`mt-4 flex items-center gap-2 text-sm font-medium ${
              statusMessage.type === 'error' ? 'text-rose-400' : 'text-[#60A5FA]'
            }`}
          >
            {statusMessage.type === 'success' && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
            <span>{statusMessage.text}</span>
          </p>
        )}
      </div>

      {/* Section 1: Export / Import JSON Backup */}
      <div className="p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl">
          <h3 className="text-base font-semibold text-[#F8FAFC]">สำรองและกู้คืนไฟล์ JSON</h3>
          <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
            ดาวน์โหลดประวัติการฝึกและท่าที่เพิ่มเองทั้งหมดเก็บเป็นไฟล์ JSON หรือนำเข้าไฟล์เดิมกลับมาใช้งานข้ามอุปกรณ์
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportClick}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-[#F8FAFC] hover:bg-[#3B82F6] transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>ส่งออก JSON</span>
          </button>

          <input
            ref={fileInputRef}
            id="import-json-input"
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            tabIndex={-1}
            aria-hidden="true"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1E293B] bg-[#090D16] px-4 py-2 text-sm font-medium text-[#F8FAFC] hover:border-[#3B82F6] hover:text-[#60A5FA] transition-colors whitespace-nowrap"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>นำเข้า JSON</span>
          </button>
        </div>
      </div>

      {/* Section 2: Reset All Data */}
      <div className="p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl">
          <h3 className="text-base font-semibold text-[#F8FAFC]">ล้างข้อมูลการบันทึกทั้งหมด</h3>
          <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
            ลบประวัติการยกเวททั้งหมดออกจากเบราว์เซอร์นี้เพื่อเริ่มบันทึกใหม่ (แนะนำให้ส่งออกไฟล์ JSON สำรองไว้ก่อน)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={logCount === 0}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1E293B] bg-[#090D16] px-4 py-2 text-sm font-medium text-[#CBD5E1] hover:border-rose-500/60 hover:text-rose-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>ล้างรายการบันทึก</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmClear}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-semibold text-[#F8FAFC] hover:bg-rose-500 transition-colors whitespace-nowrap"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>ยืนยันการล้างข้อมูล</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[44px] rounded-lg border border-[#1E293B] bg-[#090D16] px-3.5 py-2 text-sm font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors whitespace-nowrap"
              >
                ยกเลิก
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
