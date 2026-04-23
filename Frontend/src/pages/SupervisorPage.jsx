import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../api/client";
import SectionCard from "../components/SectionCard";
import SimpleTable from "../components/SimpleTable";

export default function SupervisorPage() {
  const [rows, setRows] = useState([]);
  const [selectedYear, setSelectedYear] = useState("2026-2027");

  const load = async () => {
    try {
      setRows((await api.get("/supervisor/supervisions")).data);
      toast.success("Данные обновлены");
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };
  
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const riskRows = rows.map((r, idx) => ({
    id: r?.supervision?.id || idx + 1,
    postgraduate: r?.postgraduate?.fullName || "—",
    groupName: r?.postgraduate?.groupName || "—",
    topic: r?.latestTopic?.title || "—",
    risk: r?.latestTopic?.status === "approved" ? "В норме" : "Риск",
  }));

  const bulkApprove = async () => {
    try {
      const { data } = await api.post("/supervisor/plans/bulk-approve", { academicYear: selectedYear });
      toast.success(`Подтверждено планов: ${data.updated || 0}`);
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <div className="space-y-6">
      <SectionCard title="Кабинет научного руководителя">
        <div className="bg-slate-900/40 border border-slate-700/60 rounded-xl p-5 gap-4 grid md:grid-cols-2 lg:grid-cols-3 items-center">
          <select 
            className="w-full rounded-xl border border-slate-600/60 bg-slate-950/60 text-slate-100 px-4 py-2.5 text-sm focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 shadow-inner" 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            <option value="2025-2026">2025-2026 год</option>
            <option value="2026-2027">2026-2027 год</option>
            <option value="2027-2028">2027-2028 год</option>
          </select>
          <button 
            className="w-full rounded-xl px-5 py-2.5 text-sm font-semibold border border-transparent bg-sky-400 font-medium text-slate-950 shadow-[0_8px_24px_rgba(56,189,248,0.25)] hover:shadow-[0_10px_28px_rgba(56,189,248,0.35)] hover:brightness-105 transition-all text-center" 
            onClick={bulkApprove}
          >
            Подтвердить отчеты группы
          </button>
          <button 
            className="w-full rounded-xl px-5 py-2.5 text-sm font-medium border border-slate-600 bg-slate-800/80 hover:bg-slate-700 hover:border-slate-500 text-slate-200 transition-colors" 
            onClick={load}
          >
            Обновить данные
          </button>
        </div>
      </SectionCard>

      <SectionCard title="Список ведомых и мониторинг рисков">
        <SimpleTable rows={riskRows} />
      </SectionCard>
    </div>
  );
}
