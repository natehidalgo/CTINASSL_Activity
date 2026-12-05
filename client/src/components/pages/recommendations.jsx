import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/recommendations.css";
import {
  inventoryProducts,
  productInsights,
  suppliers,
} from "../../data/sampleData";

const peso = (n) => "\u20B1" + Math.round(n).toLocaleString();

const totalStock = (p) => p.batches.reduce((sum, b) => sum + b.qty, 0);

const daysLeft = (dateStr) =>
  Math.ceil((new Date(dateStr) - new Date()) / 86400000);

const supplierActive = (name) => {
  const s = suppliers.find((x) => x.name === name);
  return s ? s.active : true;
};

function buildReorders(coverDays, safetyDays) {
  return inventoryProducts
    .map((p) => {
      const info = productInsights[p.name];
      if (!info) return null;

      const stock = totalStock(p);
      const daily = info.avgDailySales;
      const reorderPoint = Math.ceil(daily * (info.leadTimeDays + safetyDays));
      const daysOfStock = daily > 0 ? stock / daily : Infinity;
      const target = daily * (info.leadTimeDays + coverDays + safetyDays);
      const suggestedQty = Math.max(0, Math.ceil(target - stock));
      const critical = stock === 0 || daysOfStock <= info.leadTimeDays;

      return {
        id: p.id,
        name: p.name,
        stock,
        daily,
        daysOfStock,
        reorderPoint,
        suggestedQty,
        critical,
        supplier: info.supplier,
        supplierActive: supplierActive(info.supplier),
        unitCost: info.unitCost,
        cost: suggestedQty * info.unitCost,
      };
    })
    .filter((r) => r && r.stock <= r.reorderPoint)
    .sort(
      (a, b) =>
        Number(b.critical) - Number(a.critical) || a.daysOfStock - b.daysOfStock
    );
}

// FEFO simulation: batches are sold earliest-expiry first at the average daily rate
function buildExpiryRisks() {
  const risks = [];

  inventoryProducts.forEach((p) => {
    const info = productInsights[p.name];
    if (!info) return;

    const batches = p.batches
      .filter((b) => b.expiry)
      .sort((a, b) => new Date(a.expiry) - new Date(b.expiry));

    let consumed = 0;
    batches.forEach((b) => {
      const days = Math.max(0, daysLeft(b.expiry));
      const capacity = Math.max(0, info.avgDailySales * days - consumed);
      const sold = Math.min(b.qty, capacity);
      consumed += sold;
      const atRisk = Math.ceil(b.qty - sold);

      if (atRisk > 0) {
        risks.push({
          id: b.id,
          product: p.name,
          batchNo: b.batchNo,
          qty: b.qty,
          atRisk,
          days,
          value: atRisk * p.unitPrice,
          action: days <= 3 ? "Mark down now" : "Promote or bundle",
        });
      }
    });
  });

  return risks.sort((a, b) => a.days - b.days);
}

function Recommendations() {
  const [coverDays, setCoverDays] = useState(7);
  const [safetyDays, setSafetyDays] = useState(3);
  const [skipped, setSkipped] = useState(new Set());

  const reorders = useMemo(
    () => buildReorders(coverDays, safetyDays),
    [coverDays, safetyDays]
  );
  const expiryRisks = useMemo(() => buildExpiryRisks(), []);

  const toggle = (id) =>
    setSkipped((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const selected = reorders.filter((r) => r.supplierActive && !skipped.has(r.id));

  const bySupplier = Object.values(
    selected.reduce((acc, r) => {
      if (!acc[r.supplier]) {
        acc[r.supplier] = { supplier: r.supplier, items: 0, units: 0, cost: 0 };
      }
      acc[r.supplier].items += 1;
      acc[r.supplier].units += r.suggestedQty;
      acc[r.supplier].cost += r.cost;
      return acc;
    }, {})
  );

  const selectedCost = selected.reduce((sum, r) => sum + r.cost, 0);
  const criticalCount = reorders.filter((r) => r.critical).length;
  const unitsAtRisk = expiryRisks.reduce((sum, r) => sum + r.atRisk, 0);

  return (
    <div className="recs">
      <div className="page-header">
        <div>
          <h1>Recommendations</h1>
          <p className="muted">
            Suggested actions based on stock levels, sales speed and expiry dates
          </p>
        </div>
      </div>

      <section className="cards">
        <div className="card">
          <span className="card-label">Items to Reorder</span>
          <strong>{reorders.length}</strong>
        </div>
        <div className="card danger-card">
          <span className="card-label">Critical</span>
          <strong>{criticalCount}</strong>
        </div>
        <div className="card">
          <span className="card-label">Selected Order Cost</span>
          <strong>{peso(selectedCost)}</strong>
        </div>
        <div className="card warn-card">
          <span className="card-label">Units at Risk of Expiry</span>
          <strong>{unitsAtRisk}</strong>
        </div>
      </section>

      <div className="panel">
        <h2>Planning Settings</h2>
        <div className="settings">
          <label>
            Days of cover to order
            <input
              type="number"
              min="0"
              value={coverDays}
              onChange={(e) => setCoverDays(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <label>
            Safety stock (days)
            <input
              type="number"
              min="0"
              value={safetyDays}
              onChange={(e) => setSafetyDays(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <p className="muted small hint">
            Higher safety stock means products are flagged earlier. More days of
            cover means larger suggested orders.
          </p>
        </div>
      </div>

      <div className="panel">
        <h2>Suggested Reorders</h2>
        <table>
          <thead>
            <tr>
              <th></th>
              <th>Product</th>
              <th>Stock</th>
              <th>Sells / day</th>
              <th>Days left</th>
              <th>Reorder point</th>
              <th>Supplier</th>
              <th>Order qty</th>
              <th>Est. cost</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {reorders.length === 0 && (
              <tr>
                <td colSpan={10} className="empty">
                  Nothing needs reordering right now.
                </td>
              </tr>
            )}
            {reorders.map((r) => (
              <tr key={r.id}>
                <td>
                  <input
                    type="checkbox"
                    className="check"
                    disabled={!r.supplierActive}
                    checked={r.supplierActive && !skipped.has(r.id)}
                    onChange={() => toggle(r.id)}
                  />
                </td>
                <td><strong>{r.name}</strong></td>
                <td>{r.stock}</td>
                <td>{r.daily}</td>
                <td>{r.daysOfStock.toFixed(1)}</td>
                <td>{r.reorderPoint}</td>
                <td>
                  {r.supplier}
                  {!r.supplierActive && (
                    <span className="badge danger supplier-note">Inactive supplier</span>
                  )}
                </td>
                <td><strong>{r.suggestedQty}</strong></td>
                <td>{peso(r.cost)}</td>
                <td>
                  <span className={r.critical ? "badge danger" : "badge warn"}>
                    {r.critical ? "Critical" : "Reorder soon"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <h2>Order Summary by Supplier</h2>
        {bySupplier.length === 0 ? (
          <p className="muted">No items selected.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Supplier</th>
                <th>Products</th>
                <th>Total units</th>
                <th>Est. cost</th>
              </tr>
            </thead>
            <tbody>
              {bySupplier.map((s) => (
                <tr key={s.supplier}>
                  <td><strong>{s.supplier}</strong></td>
                  <td>{s.items}</td>
                  <td>{s.units}</td>
                  <td>{peso(s.cost)}</td>
                </tr>
              ))}
              <tr className="total-line">
                <td colSpan={3}>Total</td>
                <td>{peso(selectedCost)}</td>
              </tr>
            </tbody>
          </table>
        )}
        <div className="summary-actions">
          <span className="muted small">
            Products from inactive suppliers can't be ordered until the supplier is reactivated.
          </span>
          <Link to="/suppliers" className="btn primary">
            Go to Suppliers to create orders
          </Link>
        </div>
      </div>

      <div className="panel">
        <h2>Expiry Risk (FEFO)</h2>
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Batch</th>
              <th>Qty</th>
              <th>Likely unsold</th>
              <th>Expires in</th>
              <th>Value at risk</th>
              <th>Suggested action</th>
            </tr>
          </thead>
          <tbody>
            {expiryRisks.length === 0 && (
              <tr>
                <td colSpan={7} className="empty">
                  No batches are at risk of expiring unsold.
                </td>
              </tr>
            )}
            {expiryRisks.map((r) => (
              <tr key={r.id}>
                <td><strong>{r.product}</strong></td>
                <td>{r.batchNo}</td>
                <td>{r.qty}</td>
                <td>{r.atRisk}</td>
                <td>
                  <span className={r.days <= 3 ? "badge danger" : "badge warn"}>
                    {r.days} day{r.days === 1 ? "" : "s"}
                  </span>
                </td>
                <td>{peso(r.value)}</td>
                <td>{r.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="panel note">
        <details>
          <summary>How these suggestions are computed</summary>
          <ul>
            <li>Reorder point = sells per day x (supplier lead time + safety days).</li>
            <li>A product is flagged when its stock is at or below the reorder point.</li>
            <li>It is Critical when stock will run out before a new delivery could arrive.</li>
            <li>Order qty = sells per day x (lead time + cover days + safety days) - current stock.</li>
            <li>Expiry risk: batches are sold earliest-expiry first at the average daily rate, and any units left when a batch expires are counted as likely unsold.</li>
            <li>The sales and supplier figures are sample data for now. Real figures will come from the database.</li>
          </ul>
        </details>
      </div>
    </div>
  );
}

export default Recommendations;