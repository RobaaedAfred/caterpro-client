"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Panel } from "./kit";

function Bars({ title, data, x, y, money }: { title: string; data: object[]; x: string; y: string; money?: boolean }) {
  return (
    <Panel title={title}>
      {data.length === 0 ? <p className="py-12 text-center text-sm text-muted">No data yet.</p> : (
        <div className="h-60" role="img" aria-label={`${title}: ${data.map((d) => `${(d as Record<string, unknown>)[x]} ${(d as Record<string, unknown>)[y]}`).join(", ")}`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ left: money ? 8 : -20, right: 4 }}>
              <CartesianGrid vertical={false} stroke="#dbe2da" />
              <XAxis dataKey={x} tick={{ fontSize: 11 }} tickFormatter={(v: string) => (v.length > 12 ? `${v.slice(0, 11)}…` : v)} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey={y} name={money ? "Revenue (৳)" : "Bookings"} fill="#1f4d36" radius={[4, 4, 0, 0]} maxBarSize={56} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Panel>
  );
}

export default Bars;
