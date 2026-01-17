import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Switch } from '@headlessui/react';
import { toast, ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  FETCH_DEPARTMENT_URL,
  FETCH_PERMISSION_URL,
  POST_DEPARTMENT_URL,
  UPDATE_DEPARTMENT_URL,
} from '../../utils/urlConstants';

function AddEditDepartment() {
  const { id: deptId } = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [permissions, setPermissions] = useState([]);
  const [permissionToggles, setPermissionToggles] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissionsLoading, setPermissionsLoading] = useState(true);


  // Fetch all permissions initially
  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        setPermissionsLoading(true);
        const res = await axios.get(FETCH_PERMISSION_URL);
        setPermissions(res.data.permissionData || []);
      } catch (err) {
        console.error('Error fetching permissions:', err);
        toast.error('Failed to fetch permissions.',
          { position: 'top-right', autoClose: 3000, transition: Slide });
      } finally {
        setPermissionsLoading(false);
      }
    };
    fetchPermissions();
  }, []);

  useEffect(() => {
    if (deptId) {
      const fetchDepartment = async () => {
        try {
          const deptRes = await axios.get(FETCH_DEPARTMENT_URL(deptId));
          const data = deptRes.data.data;
          setName(data.name);
          //   setPermissionToggles(data.permissions || []);
          const assignedPermissionIds = (data.permissions || []).map(perm => perm._id);
          setPermissionToggles(assignedPermissionIds);
        } catch (err) {
          console.error('Error fetching department:', err);
          toast.error('Failed to fetch department details.',
            { position: 'top-right', autoClose: 3000, transition: Slide });
        }
      };

      fetchDepartment();
    }
  }, [deptId]);

  // Toggle permission selection
  const togglePermission = (permId) => {
    setPermissionToggles((prev) =>
      prev.includes(permId)
        ? prev.filter((id) => id !== permId)
        : [...prev, permId]
    );
  };

  // Save department (create or update)
  const handleSubmit = async () => {
    const body = { name, permissions: permissionToggles };
    try {
      let response;
      if (deptId) {
        response = await axios.put(UPDATE_DEPARTMENT_URL(deptId), body);
      } else {
        response = await axios.post(POST_DEPARTMENT_URL, body);
      }

      // Display success toast based on the backend message
      if (response && response.data && response.data.message) {
        toast.success(response.data.message,
          {
            position: 'top-right', autoClose: 3000, transition: Slide,
            onClose: () => navigate('/rbac/departments'),
          });
      } else {
        toast.success(`Department ${deptId ? 'updated' : 'added'} successfully.`, {
          position: 'top-right', autoClose: 3000, transition: Slide,
          onClose: () => navigate('/rbac/departments'),
        });
      }
    } catch (err) {
      console.error('Error saving department:', err);
      if (err.response && err.response.data && err.response.data.message) {
        toast.error(err.response.data.message,
          {
            position: 'top-right', autoClose: 3000, transition: Slide,
          });
      } else {
        toast.error(`Failed to ${deptId ? 'update' : 'add'} department.`,
          {
            position: 'top-right', autoClose: 3000, transition: Slide,
          });
      }
    }
  };

  const groupedPermissions = permissions.reduce((acc, perm) => {
    const categoryName = perm.category?.name || 'Uncategorized';

    if (!acc[categoryName]) {
      acc[categoryName] = [];
    }

    acc[categoryName].push(perm);
    return acc;
  }, {});

  const PermissionSkeleton = () => (
    <div className="space-y-8">
      {[1, 2, 3].map((cat) => (
        <div
          key={cat}
          className="border border-gray-600 rounded-md p-5 animate-pulse"
        >
          {/* Category Header Skeleton */}
          <div className="h-5 w-40 bg-gray-600 rounded mb-6"></div>

          {/* Permission rows skeleton */}
          <div className="space-y-5">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="flex items-start justify-between gap-6"
              >
                <div className="space-y-3">
                  {/* Permission*/}
                  <div className="h-4 w-32 bg-gray-600 rounded"></div>

                  {/* Description */}
                  <div className="h-4 w-[42rem] bg-gray-700 rounded"></div>
                  <div className="h-4 w-[42rem] bg-gray-700 rounded"></div>
                </div>

                {/* Toggle skeleton */}
                <div className="h-6 w-12 bg-gray-600 rounded-full mt-2"></div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );


  return (
    <div className="p-6 max-w-4xl mx-auto ">
      <ToastContainer />
      <button onClick={() => navigate('/rbac/departments')} className="text-blue-500 mb-4">
        &larr; Back
      </button>
      <h2 className="text-2xl font-bold mb-4 text-white">{deptId ? 'Edit' : 'Add'} Department</h2>
      <input
        className="border h-9 p-2 w-full mb-4 text-black"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Department Name"
      />


      <div className="mb-6">
        <h3 className="font-semibold mb-3 text-white">Permissions</h3>

        <div className="space-y-6">
          {permissionsLoading ? (
            <PermissionSkeleton />
          ) : (
            Object.entries(groupedPermissions).map(([categoryName, perms]) => (
              <div
                key={categoryName}
                className="border border-gray-600 rounded-md p-4"
              >
                {/* Category Header */}
                <h4 className="text-lg font-semibold text-teal-400 mb-4 border-l-4 border-teal-500 pl-3">
                  {categoryName}
                </h4>

                {/* Permissions under category */}
                <div className="space-y-3">
                  {perms.map((perm) => (
                    <div
                      key={perm._id}
                      className="flex items-start justify-between gap-4"
                    >
                      {/* Permission Name + Description */}
                      <div className="max-w-[75%]">
                        <p className="text-white font-semibold">
                          {perm.name}
                        </p>

                        <p className={`text-sm ${perm.description ? 'text-gray-300' : 'text-gray-400 italic'}`} >
                          {perm.description || '* Not Available *'}
                        </p>
                      </div>

                      {/* Toggle */}
                      <Switch
                        checked={permissionToggles.includes(perm._id)}
                        onChange={() => togglePermission(perm._id)}
                        className={`${permissionToggles.includes(perm._id)
                          ? 'bg-green-500'
                          : 'bg-gray-600'
                          } relative inline-flex h-5 w-9 md:h-6 md:w-11 items-center rounded-full transition-colors`}
                      >
                        <span
                          className={`${permissionToggles.includes(perm._id)
                            ? 'translate-x-4 md:translate-x-6'
                            : 'translate-x-1'
                            } inline-block h-4 w-4 md:h-5 md:w-5 transform rounded-full bg-white transition-transform`}
                        />
                      </Switch>
                    </div>
                  ))}
                </div>
              </div>
            )))}
        </div>
      </div>


      <div className="flex justify-end gap-4">
        <button
          onClick={handleSubmit}
          disabled={permissionsLoading}
          className="px-4 py-2 bg-blue-700 text-white rounded"
        >
          {deptId ? 'Update' : 'Add'}
        </button>
      </div>
    </div>
  );
}

export default AddEditDepartment;