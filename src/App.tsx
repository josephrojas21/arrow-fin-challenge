function App() {
  return (
    <div className="min-h-screen bg-term-bg p-6">
      <div className="mx-auto max-w-md rounded-sm border border-term-border bg-term-panel">
        <header className="flex items-center justify-between border-b border-term-border px-3 py-2">
          <span className="text-xs uppercase tracking-widest text-term-muted">
            ES — Mar 2026
          </span>
          <span className="text-xs text-term-strong">DOM</span>
        </header>

        <table className="w-full text-right text-sm">
          <thead className="text-[10px] uppercase tracking-wider text-term-muted">
            <tr>
              <th className="px-3 py-1.5 font-normal">Bid</th>
              <th className="px-3 py-1.5 font-normal text-term-strong">
                Price
              </th>
              <th className="px-3 py-1.5 font-normal">Ask</th>
            </tr>
          </thead>
          <tbody>
            {[
              { p: "4123.75", b: "—", a: "128" },
              { p: "4123.50", b: "—", a: "412" },
              { p: "4123.25", b: "—", a: "97" },
              { p: "4123.00", b: "215", a: "—" },
              { p: "4122.75", b: "488", a: "—" },
              { p: "4122.50", b: "1304", a: "—" },
            ].map((row) => (
              <tr key={row.p} className="border-t border-term-border">
                <td className="px-3 py-1 text-bid">{row.b}</td>
                <td className="px-3 py-1 text-term-strong">{row.p}</td>
                <td className="px-3 py-1 text-ask">{row.a}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <footer className="border-t border-term-border px-3 py-1.5 text-[10px] text-term-muted">
          smoke test · tailwind v4 · monospace · tabular-nums
        </footer>
      </div>
    </div>
  );
}

export default App;
