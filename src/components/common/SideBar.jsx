import { NavLink } from "react-router";
import { FaUser, FaPlus, FaEdit, FaTable, FaChartBar, FaHistory, FaHome } from "react-icons/fa";
import useAuth from "../../hooks/useAuth";

const Sidebar = () => {
  const { user } = useAuth();
  
  // Get user role
  const userRole = user?.role || (user?.displayName === "Organizer" ? "organizer" : "participant");

  const organizerLinks = [
    { to: "/dashboard", label: "Dashboard", icon: <FaHome /> },
    { to: "/dashboard/organizer/profile", label: "Profile", icon: <FaUser /> },
    { to: "/dashboard/organizer/add-camp", label: "Add A Camp", icon: <FaPlus /> },
    { to: "/dashboard/organizer/manage-camps", label: "Manage Camps", icon: <FaEdit /> },
    { to: "/dashboard/organizer/manage-registered-camps", label: "Manage Registered", icon: <FaTable /> },
  ];

  const participantLinks = [
    { to: "/dashboard", label: "Dashboard", icon: <FaHome /> },
    { to: "/dashboard/participant/analytics", label: "Analytics", icon: <FaChartBar /> },
    { to: "/dashboard/participant/profile", label: "Profile", icon: <FaUser /> },
    { to: "/dashboard/participant/registered-camps", label: "Registered Camps", icon: <FaTable /> },
    { to: "/dashboard/participant/payment-history", label: "Payment History", icon: <FaHistory /> },
  ];

  const links = userRole === "organizer" ? organizerLinks : participantLinks;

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
