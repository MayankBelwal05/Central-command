import React from "react";
import { Routes, Route, useLocation, useNavigate, } from "react-router-dom";

import "./App.css";
import Protected from "./components/common/Protected";
import { appRoutes } from "./routes/RouteConfig";

// Toastify imports
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from "./components/common/Navbar";
import { useEffect } from "react";
import { getAuthChannel } from "./utils/crossTabSync";
import { useDispatch, useSelector } from "react-redux";
import { setLoggedIn, setUser } from "./reducers/UserSlice";

function App() {
  const location = useLocation().pathname;
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const isLoggedIn = useSelector((state)=> state.user.isLoggedIn);

  useEffect(() => {
    const channel = getAuthChannel();

    channel.onmessage = (event) => {
      if (event.data?.type === "LOGOUT") {
        dispatch(setLoggedIn(false));
        dispatch(setUser(null));
        navigate("/login", { replace: true });
      }
    };

  }, [dispatch, navigate]);

  return (
    <>
      <div className="App">
        {/* Navbar mounted ONLY if logged in */}
        {isLoggedIn && <Navbar />}
        <div className="app-body">
          <main style={{ height: location.endsWith('/login') ? 'auto' : 'calc(100vh - 60px)' }} className="app-content">
            <Routes>
              {renderRoutes(appRoutes)}
            </Routes>
          </main>
        </div>
      </div>

      {/* Toast Container globally available */}
      <ToastContainer 
        position="top-center" 
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </>
  );
}

export default App;

const renderRoutes = (routes, basePath = '') => {
  return routes.map(({ to, element, nestedRoutes, protected: isProtected, requiredPermission, requiredInternalRole }) => {
    const fullPath = basePath + to;

    if (nestedRoutes && nestedRoutes.length > 0) {
      return (
        <Route
          key={fullPath}
          path={to}
          element={isProtected ? <Protected requiredPermission={requiredPermission} requiredInternalRole={requiredInternalRole}>{element}</Protected> : element}
        >
          {renderRoutes(nestedRoutes)}
        </Route>
      );
    }

    return (
      <Route
        key={fullPath}
        path={fullPath}
        element={isProtected ? <Protected requiredPermission={requiredPermission} requiredInternalRole={requiredInternalRole}>{element}</Protected> : element}
      />
    );
  });
};
