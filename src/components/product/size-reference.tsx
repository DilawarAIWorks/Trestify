export function SizeReference({ type }: { type: string }) {
  const boots = type === "boots";
  return (
    <details className="mt-6 rounded-lg border border-line p-4 text-sm">
      <summary className="cursor-pointer font-semibold">US, UK and EU size comparison</summary>
      <table className="my-3 w-full text-left">
        <caption className="py-2 text-left text-muted">Women’s {boots ? "footwear" : "clothing"} · approximate reference</caption>
        <thead><tr><th>US</th><th>UK</th><th>EU</th></tr></thead>
        <tbody>
          {(boots ? [[8,5.5,39],[8.5,6,40],[9,6.5,40.5]] :
            [[2,6,34],[4,8,36],[6,10,38],[8,12,40],[10,14,42],[12,16,44],[14,18,46],[16,20,48]]
          ).map(([us,uk,eu]) => <tr key={us}><td>{us}</td><td>{uk}</td><td>{eu}</td></tr>)}
        </tbody>
      </table>
      <p className="text-muted">
        Example from {boots ? <a className="link-accent" href="https://www.nike.com/gb/size-fit/womens-footwear">Nike</a>
          : <a className="link-accent" href="https://www.asos.com/us/discover/size-charts/women/dresses/">ASOS</a>}.
        {" "}Brands vary. Use the seller’s chart for this item. Divide centimeters by 2.54 for inches
        (e.g. {boots ? "38 cm ≈ 15 in" : "76 cm ≈ 30 in"}).
      </p>
    </details>
  );
}
