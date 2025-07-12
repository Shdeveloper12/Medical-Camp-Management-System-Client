import { NavLink, useLocation } from "react-router";
import { FaUser, FaPlus, FaEdit, FaTable, FaChartBar, FaHistory } from "react-icons/fa";

const Sidebar = () => {
  const location = useLocation();
  const isOrganizer = location.pathname.includes("/organizer");

  const organizerLinks = [
    { to: ".", label: "Profile", icon: <FaUser /> },
    { to: "add-camp", label: "Add A Camp", icon: <FaPlus /> },
    { to: "manage-camps", label: "Manage Camps", icon: <FaEdit /> },
    { to: "manage-registered", label: "Manage Registered Camps", icon: <FaTable /> },
  ];

  const participantLinks = [
    { to: ".", label: "Analytics", icon: <FaChartBar /> },
    { to: "profile", label: "Profile", icon: <FaUser /> },
    { to: "registered-camps", label: "Registered Camps", icon: <FaTable /> },
    { to: "payment-history", label: "Payment History", icon: <FaHistory /> },
  ];

  const links = isOrganizer ? organizerLinks : participantLinks;

  return (
    <aside className="w-64  border-r shadow-md hidden md:block">
      <div className="p-6 text-xl font-bold border-b">Dashboard</div>
      <nav className="p-4 space-y-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2 rounded hover:bg-blue-100 ${
                isActive ? "bg-blue-400 font-semibold" : "text-gray-500"
              }`
            }
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
