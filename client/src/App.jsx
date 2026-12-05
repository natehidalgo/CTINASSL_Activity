import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/layout/layout";
import Login from "./components/pages/login";
import Dashboard from "./components/pages/dashboard";
import Inventory from "./components/pages/inventory";
import Suppliers from "./components/pages/suppliers";
import Recommendations from "./components/pages/recommendations";
import Reports from "./components/pages/reports";
import Users from "./components/pages/users";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/recommendations" element={<Recommendations />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/users" element={<Users />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
