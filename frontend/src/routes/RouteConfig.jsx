import { Navigate } from "react-router-dom";
import Loginpage from '../pages/Loginpage.jsx'
import RbacLayout from '../pages/RbacLayout.jsx'
import { centralRbacRoutes } from './centralRbacRoutes.jsx'
import NotFound from '../components/common/NotFound.jsx'

export const appRoutes = [
	// Root redirect
	{
		to: "/",
		element: <Navigate to="/rbac" replace />,
		protected: true,
		showInSidebar: false,
	},

	// Login
	{
		to: "/login",
		element: <Loginpage />,
		protected: false,
		showInSidebar: false,
	},

	// RBAC
	{
		to: "/rbac",
		label: "RBAC Management",
		element: <RbacLayout />,
		protected: true,
		showInSidebar: true,
		requiredInternalRole: ["Admin", "Super Admin"], // custom condition
		nestedRoutes: centralRbacRoutes,
	},

	// Wild Card to catch all other routes
	{
		to: "*",
		element: <NotFound />,
		showInSidebar: false,
	},
];