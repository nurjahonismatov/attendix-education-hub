import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { exportExcel, exportPdf } from '@/lib/reports';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Card } from './shared';

export function SchoolReports({ instId }: { instId: string }) {
  const { t } = useI18n();
  const [kind, setKind] = useState<'finance' | 'grades' | 'homework'>('finance');
  const report = useQuery({
    queryKey: ['school-report', instId, kind],
    queryFn: async (): Promise<(string | number)[][]> => {
      if (kind === 'finance') {
        const r = await supabase.from('payments').select('month,amount,paid,students(full_name)').eq('institution_id', instId).order('month', { ascending: false }).limit(1000);
        if (r.error) throw r.error;
        return [['Name', 'Month', 'Amount', 'Paid'], ...r.data.map(x => [x.students?.full_name ?? '', x.month, Number(x.amount), x.paid ? 'Yes' : 'No'])];
      }
      if (kind === 'grades') {
        const r = await supabase.from('grades').select('grade_date,value,note,students(full_name),subjects(name)').eq('institution_id', instId).order('grade_date', { ascending: false }).limit(1000);
        if (r.error) throw r.error;
        return [['Name', 'Date', 'Subject', 'Grade', 'Note'], ...r.data.map(x => [x.students?.full_name ?? '', x.grade_date, x.subjects?.name ?? '', x.value, x.note ?? ''])];
      }
      const r = await supabase.from('homework_submissions').select('answer,submitted_at,students(full_name),homework!inner(title,institution_id)').eq('homework.institution_id', instId).order('submitted_at', { ascending: false }).limit(1000);
      if (r.error) throw r.error;
      return [['Name', 'Homework', 'Answer', 'Submitted'], ...r.data.map(x => [x.students?.full_name ?? '', x.homework.title, x.answer, x.submitted_at])];
    },
  });
  return <Card title={t('reports')}><div className="flex flex-wrap gap-3">
    <select aria-label={t('reports')} className="rounded-md border bg-background p-2" value={kind} onChange={e => { const v = e.target.value; if (v === 'finance' || v === 'grades' || v === 'homework') setKind(v); }}>
      <option value="finance">{t('finance')}</option><option value="grades">{t('grades')}</option><option value="homework">{t('homework')}</option>
    </select>
    <Button variant="outline" disabled={!report.data} onClick={() => { if (report.data) exportExcel(`attendix-${kind}`, report.data); }}>{t('exportExcel')}</Button>
    <Button variant="outline" disabled={!report.data} onClick={() => { if (report.data) exportPdf(`attendix-${kind}`, report.data); }}>{t('print')}</Button>
  </div><div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><tbody>{report.data?.slice(0, 11).map((row, i) => <tr key={i} className="border-t">{row.map((cell, j) => <td className="max-w-80 break-words px-3 py-2" key={j}>{cell}</td>)}</tr>)}</tbody></table></div></Card>;
}