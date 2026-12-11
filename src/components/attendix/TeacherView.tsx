import {SchoolReports} from './SchoolReports';
import {useI18n} from '@/lib/i18n';
import {AttendanceHistory} from "./AttendanceHistory";
import {SchoolTools} from "./SchoolTools";
import {QrAttendance} from "./QrAttendance";
import { AttendanceMarker, GradeEntry, StatsPanel } from "./shared";

export function TeacherView({ instId }: { instId: string }) {
  const {t}=useI18n();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("teacherPanel")}</h1>
      <AttendanceMarker instId={instId} /><AttendanceHistory instId={instId} editable/>
      <GradeEntry instId={instId} /><QrAttendance instId={instId}/><SchoolTools instId={instId} teacher/>
      <StatsPanel instId={instId} /><SchoolReports instId={instId}/>
    </div>
  );
}
