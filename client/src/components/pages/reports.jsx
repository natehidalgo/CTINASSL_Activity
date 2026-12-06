import { useMemo, useState } from "react";
import "../styles/reports.css";
import {
  salesHistory,
  inventoryProducts,
  purchaseOrders,
} from "../../data/sampleData";

const peso = (n) => "\u20B1" + Math.round(n).toLocaleString();
const totalStock = (p) => p.batches.reduce((sum, b) => sum + b.qty, 0);
const daysLeft = (dateStr) =>
  Math.ceil((new Date(dateStr) - new Date()) / 86400000);
const dateDaysAgo = (n) =>
  new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
const poTotal = (po) => po.lines.reduce((sum, l) => sum + l.qty * l.unitCost, 0);

const TABS = [
  { id: "sales", label: "Sales" },
  { id: "inventory", label: "Inventory" },
  { id: "purchases", label: "Purchases" },
  { id: "expiry", label: "Expiry" },
];

const STOCK_BADGE = {
  "In Stock": "badge ok",
  "Low Stock": "badge warn",
  "Out of Stock": "badge danger",
};

const PO_BADGE = {
  Pending: "badge warn",
  Approved: "badge info",
  Delivered: "badge ok",
  Cancelled: "badge danger",
};

function downloadCsv(filename, headers, rows) {
  const escape = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  const text = [headers, ...rows]
    .map((row) => row.map(escape).join(","))
    .join("\n");
  const blob = new Blob([text], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function Reports() {
  const [tab, setTab] = useState("sales");
  const [range, setRange] = useState(30);

  const sales = useMemo(() => {
    const cutoff = dateDaysAgo(range);
    const records = salesHistory.filter((r) => r.date > cutoff);
    const byProduct = {};
    const byDay = {};

    records.forEach((r) => {
      if (!byProduct[r.product]) {
        byProduct[r.product] = {
          name: r.product,
          category: r.category,
          units: 0,
          revenue: 0,
        };
      }
      byProduct[r.product].units += r.units;
      byProduct[r.product].revenue += r.revenue;
      byDay[r.date] = (byDay[r.date] || 0) + r.revenue;
    });

    const products = Object.values(byProduct).sort((a, b) => b.revenue - a.revenue);
    const days = Object.keys(byDay)
      .sort()
      .map((d) => ({ date: d, revenue: byDay[d] }));

    return {
      products,
      days,
      revenue: products.reduce((sum, p) => sum + p.revenue, 0),
      units: products.reduce((sum, p) => sum + p.units, 0),
    };
  }, [range]);

  const inventory = useMemo(() => {
    const rows = inventoryProducts
      .map((p) => {
        const stock = totalStock(p);
        const status =
          stock === 0 ? "Out of Stock" : stock <= p.reorderLevel ? "Low Stock" : "In Stock";
        return {
          name: p.name,
          category: p.category,
          stock,
          unitPrice: p.unitPrice,
          value: stock * p.unitPrice,
          status,
        };
      })
      .sort((a, b) => b.value - a.value);

    return {
      rows,
      units: rows.reduce((sum, r) => sum + r.stock, 0),
      value: rows.reduce((sum, r) => sum + r.value, 0),
      attention: rows.filter((r) => r.status !== "In Stock").length,
    };
  }, []);

  const purchases = useMemo(() => {
    const cutoff = dateDaysAgo(range);
    const rows = purchaseOrders
      .filter((o) => o.date > cutoff)
      .map((o) => ({ ...o, total: poTotal(o) }));

    return {
      rows,
      spent: rows
        .filter((o) => o.status !== "Cancelled")
        .reduce((sum, o) => sum + o.total, 0),
      open: rows
        .filter((o) => o.status === "Pending" || o.status === "Approved")
        .reduce((sum, o) => sum + o.total, 0),
      delivered: rows.filter((o) => o.status === "Delivered").length,
    };
  }, [range]);

  const expiry = useMemo(() => {
    const rows = [];
    inventoryProducts.forEach((p) => {
      p.batches.forEach((b) => {
        if (!b.expiry) return;
        const days = daysLeft(b.expiry);
        if (days <= range) {
          rows.push({
            product: p.name,
            batchNo: b.batchNo,
            qty: b.qty,
            expiry: b.expiry,
            days,
            value: b.qty * p.unitPrice,
          });
        }
      });
    });
    rows.sort((a, b) => a.days - b.days);

    return {
      rows,
      units: rows.reduce((sum, r) => sum + r.qty, 0),
      value: rows.reduce((sum, r) => sum + r.value, 0),
      expired: rows.filter((r) => r.days < 0).length,
    };
  }, [range]);

  const exportCsv = () => {
    if (tab === "sales") {
      downloadCsv(
        "sales-report.csv",
        ["Product", "Category", "Units sold", "Revenue"],
        sales.products.map((p) => [p.name, p.category, p.units, p.revenue])
      );
    } else if (tab === "inventory") {
      downloadCsv(
        "inventory-report.csv",
        ["Product", "Category", "Stock", "Unit price", "Stock value", "Status"],
        inventory.rows.map((r) => [r.name, r.category, r.stock, r.unitPrice, r.value, r.status])
      );
    } else if (tab === "purchases") {
      downloadCsv(
        "purchases-report.csv",
        ["PO No.", "Supplier", "Date", "Status", "Total"],
        purchases.rows.map((o) => [o.poNo, o.supplierName, o.date, o.status, o.total])
      );
    } else {
      downloadCsv(
        "expiry-report.csv",
        ["Product", "Batch", "Quantity", "Expiry date", "Days left", "Value"],
        expiry.rows.map((r) => [r.product, r.batchNo, r.qty, r.expiry, r.days, r.value])
      );
    }
  };

  const rangeLabel = (n) => (tab === "expiry" ? "Next " + n + " days" : "Last " + n + " days");
  const maxDay = Math.max(1, ...sales.days.map((d) => d.revenue));
  const titles = {
    sales: "Sales Report",
    inventory: "Inventory Report",
    purchases: "Purchases Report",
    expiry: "Expiry Report",
  };

  return (
    <div className="reports">
      <div className="page-header">
        <div>
          <h1>Reports</h1>
          <p className="muted">Review sales, stock, purchases and expiry</p>
        </div>
        <div className="report-controls no-print">
          {tab !== "inventory" && (
            <select value={range} onChange={(e) => setRange(Number(e.target.value))}>
              {[7, 30, 90].map((n) => (
                <option key={n} value={n}>{rangeLabel(n)}</option>
              ))}
            </select>
          )}
          <button className="btn" onClick={exportCsv}>Export CSV</button>
          <button className="btn primary" onClick={() => window.print()}>Print</button>
        </div>
      </div>

      <div className="tabs no-print">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={"tab" + (tab === t.id ? " active" : "")}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="print-only">
        <h2>{titles[tab]}</h2>
        <p className="muted small">Generated {new Date().toLocaleString()}</p>
      </div>

      {tab === "sales" && (
        <>
          <section className="cards">
            <div className="card">
              <span className="card-label">Total Revenue</span>
              <strong>{peso(sales.revenue)}</strong>
            </div>
            <div className="card">
              <span className="card-label">Units Sold</span>
              <strong>{sales.units.toLocaleString()}</strong>
            </div>
            <div className="card">
              <span className="card-label">Average per Day</span>
              <strong>{peso(sales.revenue / range)}</strong>
            </div>
            <div className="card">
              <span className="card-label">Top Product</span>
              <strong className="card-text">
                {sales.products[0] ? sales.products[0].name : "-"}
              </strong>
            </div>
          </section>

          <div className="panel">
            <h2>Daily Revenue</h2>
            <div className="daily-chart">
              {sales.days.map((d) => (
                <div
                  key={d.date}
                  className="daily-bar"
                  style={{ height: (d.revenue / maxDay) * 100 + "%" }}
                  title={d.date + ": " + peso(d.revenue)}
                />
              ))}
            </div>
            <div className="chart-axis">
              <span>{sales.days[0] ? sales.days[0].date : ""}</span>
              <span>{sales.days.length ? sales.days[sales.days.length - 1].date : ""}</span>
            </div>
          </div>

          <div className="panel">
            <h2>Sales by Product</h2>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Units sold</th>
                  <th>Revenue</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {sales.products.map((p) => (
                  <tr key={p.name}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.category}</td>
                    <td>{p.units.toLocaleString()}</td>
                    <td>{peso(p.revenue)}</td>
                    <td>{((p.revenue / sales.revenue) * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "inventory" && (
        <>
          <section className="cards">
            <div className="card">
              <span className="card-label">Products</span>
              <strong>{inventory.rows.length}</strong>
            </div>
            <div className="card">
              <span className="card-label">Units in Stock</span>
              <strong>{inventory.units.toLocaleString()}</strong>
            </div>
            <div className="card">
              <span className="card-label">Stock Value (retail)</span>
              <strong>{peso(inventory.value)}</strong>
            </div>
            <div className="card danger-card">
              <span className="card-label">Low or Out of Stock</span>
              <strong>{inventory.attention}</strong>
            </div>
          </section>

          <div className="panel">
            <h2>Stock on Hand</h2>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Unit price</th>
                  <th>Stock value</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {inventory.rows.map((r) => (
                  <tr key={r.name}>
                    <td><strong>{r.name}</strong></td>
                    <td>{r.category}</td>
                    <td>{r.stock}</td>
                    <td>{peso(r.unitPrice)}</td>
                    <td>{peso(r.value)}</td>
                    <td><span className={STOCK_BADGE[r.status]}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "purchases" && (
        <>
          <section className="cards">
            <div className="card">
              <span className="card-label">Orders</span>
              <strong>{purchases.rows.length}</strong>
            </div>
            <div className="card">
              <span className="card-label">Total Spent</span>
              <strong>{peso(purchases.spent)}</strong>
            </div>
            <div className="card warn-card">
              <span className="card-label">Open Orders Value</span>
              <strong>{peso(purchases.open)}</strong>
            </div>
            <div className="card">
              <span className="card-label">Delivered</span>
              <strong>{purchases.delivered}</strong>
            </div>
          </section>

          <div className="panel">
            <h2>Purchase Orders</h2>
            <table>
              <thead>
                <tr>
                  <th>PO No.</th>
                  <th>Supplier</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {purchases.rows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="empty">
                      No purchase orders in this period.
                    </td>
                  </tr>
                )}
                {purchases.rows.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.poNo}</strong></td>
                    <td>{o.supplierName}</td>
                    <td>{o.date}</td>
                    <td><span className={PO_BADGE[o.status]}>{o.status}</span></td>
                    <td>{peso(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "expiry" && (
        <>
          <section className="cards">
            <div className="card warn-card">
              <span className="card-label">Batches Expiring</span>
              <strong>{expiry.rows.length}</strong>
            </div>
            <div className="card">
              <span className="card-label">Units Affected</span>
              <strong>{expiry.units.toLocaleString()}</strong>
            </div>
            <div className="card">
              <span className="card-label">Value (retail)</span>
              <strong>{peso(expiry.value)}</strong>
            </div>
            <div className="card danger-card">
              <span className="card-label">Already Expired</span>
              <strong>{expiry.expired}</strong>
            </div>
          </section>

          <div className="panel">
            <h2>Expiring Batches (FEFO order)</h2>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Batch</th>
                  <th>Qty</th>
                  <th>Expiry date</th>
                  <th>Time left</th>
                  <th>Value</th>
                </tr>
              </thead>
              <tbody>
                {expiry.rows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="empty">
                      No batches expire in this period.
                    </td>
                  </tr>
                )}
                {expiry.rows.map((r) => (
                  <tr key={r.product + r.batchNo}>
                    <td><strong>{r.product}</strong></td>
                    <td>{r.batchNo}</td>
                    <td>{r.qty}</td>
                    <td>{r.expiry}</td>
                    <td>
                      <span
                        className={
                          r.days < 0 ? "badge danger" : r.days <= 3 ? "badge danger" : r.days <= 7 ? "badge warn" : "badge ok"
                        }
                      >
                        {r.days < 0 ? "Expired" : r.days + " day" + (r.days === 1 ? "" : "s")}
                      </span>
                    </td>
                    <td>{peso(r.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default Reports;