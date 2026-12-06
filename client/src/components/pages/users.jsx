import { useMemo, useState } from "react";
import "../styles/users.css";
import { users as initialUsers, suppliers } from "../../data/sampleData";

const ROLES = ["Admin", "Store Manager", "Inventory Staff", "Supplier"];

const PLATFORM = {
  Admin: "Web",
  "Store Manager": "Web",
  "Inventory Staff": "Mobile",
  Supplier: "Mobile",
};

const ROLE_BADGE = {
  Admin: "badge info",
  "Store Manager": "badge ok",
  "Inventory Staff": "badge warn",
  Supplier: "badge neutral",
};

// Proposed access: Yes / Own (own records only) / - (no access)
const MODULES = [
  { name: "Dashboard", access: ["Yes", "Yes", "-", "-"] },
  { name: "Inventory", access: ["Yes", "Yes", "Yes", "-"] },
  { name: "Suppliers and Orders", access: ["Yes", "Yes", "-", "Own"] },
  { name: "Recommendations", access: ["Yes", "Yes", "-", "-"] },
  { name: "Reports", access: ["Yes", "Yes", "-", "-"] },
  { name: "Users", access: ["Yes", "-", "-", "-"] },
];

const ACCESS_BADGE = { Yes: "badge ok", Own: "badge info", "-": "badge neutral" };

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const lastSeen = (dateStr) => {
  if (!dateStr) return "Never";
  const days = Math.round((new Date() - new Date(dateStr)) / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return days + " days ago";
};

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function UserForm({ user, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: user ? user.name : "",
    email: user ? user.email : "",
    role: user ? user.role : ROLES[1],
    active: user ? user.active : true,
    supplier: user ? user.supplier : "",
  });
  const [error, setError] = useState("");

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (form.role === "Supplier" && !form.supplier) {
      setError("Choose which supplier this account belongs to.");
      return;
    }
    const message = onSave(form);
    if (message) setError(message);
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>
        Full name
        <input value={form.name} onChange={set("name")} required />
      </label>
      <label>
        Email
        <input type="email" value={form.email} onChange={set("email")} required />
      </label>
      <div className="form-row">
        <label>
          Role
          <select value={form.role} onChange={set("role")}>
            {ROLES.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select
            value={form.active ? "active" : "inactive"}
            onChange={(e) => setForm({ ...form, active: e.target.value === "active" })}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
      </div>

      {form.role === "Supplier" && (
        <label>
          Linked supplier
          <select value={form.supplier} onChange={set("supplier")}>
            <option value="">Select a supplier...</option>
            {suppliers.map((s) => (
              <option key={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
      )}

      <p className="muted small">
        Uses the {PLATFORM[form.role].toLowerCase()} app.
        {!user && " A temporary password will be emailed once the backend is connected."}
      </p>

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn primary">
          {user ? "Save changes" : "Add user"}
        </button>
      </div>
    </form>
  );
}

function Users() {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState(null);

  const closeModal = () => setModal(null);
  const flash = (message, type = "ok") => setNotice({ message, type });

  const activeAdmins = users.filter((u) => u.role === "Admin" && u.active).length;
  const isLastAdmin = (u) => u.role === "Admin" && u.active && activeAdmins === 1;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchSearch =
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchRole = roleFilter === "All" || u.role === roleFilter;
      const matchStatus =
        statusFilter === "All" ||
        (statusFilter === "active" ? u.active : !u.active);
      return matchSearch && matchRole && matchStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const saveUser = (form) => {
    const email = form.email.trim().toLowerCase();
    const duplicate = users.some(
      (u) =>
        u.email.toLowerCase() === email && (!modal.user || u.id !== modal.user.id)
    );
    if (duplicate) return "That email is already used by another account.";

    const data = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      active: form.active,
      supplier: form.role === "Supplier" ? form.supplier : "",
    };

    if (modal.user) {
      if (isLastAdmin(modal.user) && (data.role !== "Admin" || !data.active)) {
        return "At least one active Admin is required.";
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === modal.user.id ? { ...u, ...data } : u))
      );
      flash("Updated " + data.name + ".");
    } else {
      setUsers((prev) => [{ id: uid(), ...data, lastLogin: "" }, ...prev]);
      flash(
        "Added " + data.name + ". A temporary password will be emailed once the backend is connected."
      );
    }
    closeModal();
    return null;
  };

  const toggleActive = (u) => {
    if (u.active && isLastAdmin(u)) {
      flash("You can't deactivate the last active Admin.", "error");
      return;
    }
    setUsers((prev) =>
      prev.map((x) => (x.id === u.id ? { ...x, active: !x.active } : x))
    );
    flash(u.name + " is now " + (u.active ? "inactive" : "active") + ".");
  };

  const deleteUser = (u) => {
    if (isLastAdmin(u)) {
      flash("You can't delete the last active Admin.", "error");
      return;
    }
    if (window.confirm('Delete "' + u.name + '"?')) {
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
      flash("Deleted " + u.name + ".");
    }
  };

  const resetPassword = (u) => {
    flash(
      "Password reset requested for " + u.name + ". An email would be sent once the backend is connected."
    );
  };

  return (
    <div className="users">
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p className="muted">Manage accounts and roles</p>
        </div>
        <button className="btn primary" onClick={() => setModal({ type: "user" })}>
          + Add User
        </button>
      </div>

      <section className="cards">
        <div className="card">
          <span className="card-label">Total Users</span>
          <strong>{users.length}</strong>
        </div>
        <div className="card">
          <span className="card-label">Active</span>
          <strong>{users.filter((u) => u.active).length}</strong>
        </div>
        <div className="card warn-card">
          <span className="card-label">Inactive</span>
          <strong>{users.filter((u) => !u.active).length}</strong>
        </div>
        <div className="card">
          <span className="card-label">Admins</span>
          <strong>{users.filter((u) => u.role === "Admin").length}</strong>
        </div>
      </section>

      {notice && (
        <div className={"notice " + notice.type}>
          <span>{notice.message}</span>
          <button onClick={() => setNotice(null)} aria-label="Dismiss">
            &times;
          </button>
        </div>
      )}

      <div className="toolbar">
        <input
          className="search"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="All">All roles</option>
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <p className="muted small">
        Showing {filtered.length} of {users.length} users
      </p>

      <div className="panel">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>App</th>
              <th>Linked supplier</th>
              <th>Last sign-in</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="empty">No users match your filters.</td>
              </tr>
            )}
            {filtered.map((u) => (
              <tr key={u.id}>
                <td>
                  <strong>{u.name}</strong>
                  <span className="user-email">{u.email}</span>
                </td>
                <td><span className={ROLE_BADGE[u.role]}>{u.role}</span></td>
                <td>{PLATFORM[u.role]}</td>
                <td>{u.supplier || "-"}</td>
                <td>{lastSeen(u.lastLogin)}</td>
                <td>
                  <span className={u.active ? "badge ok" : "badge danger"}>
                    {u.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="actions">
                  <button className="btn small" onClick={() => setModal({ type: "user", user: u })}>
                    Edit
                  </button>
                  <button className="btn small" onClick={() => resetPassword(u)}>
                    Reset password
                  </button>
                  <button className="btn small" onClick={() => toggleActive(u)}>
                    {u.active ? "Deactivate" : "Activate"}
                  </button>
                  <button className="btn small danger" onClick={() => deleteUser(u)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <h2>Role Permissions</h2>
        <table className="perm-table">
          <thead>
            <tr>
              <th>Module</th>
              {ROLES.map((r) => (
                <th key={r}>{r}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MODULES.map((m) => (
              <tr key={m.name}>
                <td><strong>{m.name}</strong></td>
                {m.access.map((a, i) => (
                  <td key={ROLES[i]}>
                    <span className={ACCESS_BADGE[a]}>{a}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted small">
          This is a starting proposal. Adjust it to match your system design.
        </p>
      </div>

      {modal && modal.type === "user" && (
        <Modal title={modal.user ? "Edit User" : "Add User"} onClose={closeModal}>
          <UserForm user={modal.user} onSave={saveUser} onCancel={closeModal} />
        </Modal>
      )}
    </div>
  );
}

export default Users;