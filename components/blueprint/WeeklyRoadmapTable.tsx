interface RoadmapDay {
  day: string;
  focus_area: string;
  objectives: string;
  tasks: string;
}

export function WeeklyRoadmapTable({ roadmap }: { roadmap: RoadmapDay[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-50 border-b">
            <th className="text-left px-4 py-3 font-semibold text-slate-700 w-24">Day</th>
            <th className="text-left px-4 py-3 font-semibold text-slate-700">Focus Area</th>
            <th className="text-left px-4 py-3 font-semibold text-slate-700 hidden sm:table-cell">Objectives</th>
            <th className="text-left px-4 py-3 font-semibold text-slate-700 hidden md:table-cell">Key Tasks</th>
          </tr>
        </thead>
        <tbody>
          {roadmap.map((row, i) => (
            <tr key={row.day} className={i % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
              <td className="px-4 py-3 font-semibold text-amber-700">{row.day}</td>
              <td className="px-4 py-3 text-slate-700">{row.focus_area}</td>
              <td className="px-4 py-3 text-slate-600 hidden sm:table-cell">{row.objectives}</td>
              <td className="px-4 py-3 text-slate-600 hidden md:table-cell">{row.tasks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
