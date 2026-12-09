import {AttendanceHistory} from "./AttendanceHistory";
import {SchoolTools} from "./SchoolTools";
import {QrAttendance} from "./QrAttendance";
import { AttendanceMarker, GradeEntry, StatsPanel } from "./shared";

export function TeacherView({ instId }: { instId: string }) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">O‘qituvchi paneli</h1>
      <AttendanceMarker instId={instId} /><AttendanceHistory instId={instId} editable/>
      <GradeEntry instId={instId} /><QrAttendance instId={instId}/><SchoolTools instId={instId} teacher/>
      <StatsPanel instId={instId} />
    </div>
  );
}
