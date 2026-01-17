import Homepage from "../pages/Homepage.jsx";
import UserManagementDashboard from "../pages/UserManagementDashboard.jsx";
import PermissionIndex from "../components/PermissionManagement/PermissionIndex.jsx";
import AddEditDepartment from "../components/DepartmentManagement/AddEditDepartment.jsx";
import DepartmentIndex from "../components/DepartmentManagement/DepartmentIndex.jsx";
import RolesIndex from "../components/RolesManagement/RolesIndex.jsx";
import AddEditRoles from "../components/RolesManagement/AddEditRoles.jsx";
import NfoHyperlinks from "../components/NFOhyperlinks/NfoHyperlinks.jsx";
import AdminList from "../components/AdminManagement/AdminList.jsx";
import EditUser from "../pages/UserActions/EditUser.jsx";
import AddUser from "../pages/UserActions/AddUser.jsx";
import Protected from "../components/common/Protected.jsx";
import ApplicationManagement from "../components/ApplicationManagement/ApplicationManagement.jsx";

export const centralRbacRoutes = [
    { to: "", element: <Homepage /> },
    { to: "users", element: <UserManagementDashboard /> },
    { to: "users/:userId", element: <EditUser /> },
    { to: "addUser", element: <AddUser /> },
    { to: "permissions", element: <PermissionIndex /> },
    { to: "departments", element: <DepartmentIndex /> },
    { to: "departments/add", element: <AddEditDepartment /> },
    { to: "departments/edit/:id", element: <AddEditDepartment /> },
    { to: "roles", element: <RolesIndex /> },
    { to: "roles/manage", element: <RolesIndex /> },
    { to: "roles/add/:deptId", element: <AddEditRoles /> },
    { to: "roles/edit/:deptId", element: <AddEditRoles /> },
    { to: "nfohyperlinks", element: <NfoHyperlinks /> },
    { to: "application", element: <ApplicationManagement /> },
    { to: "admin", element: <Protected requiredInternalRole={["Super Admin"]}><AdminList /></Protected> },
];