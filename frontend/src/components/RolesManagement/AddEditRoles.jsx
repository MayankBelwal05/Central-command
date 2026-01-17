import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FETCH_DEPARTMENT_URL,
  FETCH_PERMISSION_URL,
  FETCH_ROLES_URL,
  POST_ROLE_URL,
  UPDATE_ROLE_URL,
} from '../../utils/urlConstants';
import { Switch } from '@headlessui/react';
import { toast, ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


function AddEditRoles() {
  const { deptId } = useParams();
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState(deptId !== 'new' ? deptId : '');
  const [permissions, setPermissions] = useState([]);
  const [roleName, setRoleName] = useState('');
  const [permissionToggles, setPermissionToggles] = useState([]);
  const [existingRole, setExistingRole] = useState(null);
  const [permissionsLoading, setPermissionsLoading] = useState(true);


  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setPermissionsLoading(true);
        const [deptRes, permRes] = await Promise.all([
          axios.get(FETCH_DEPARTMENT_URL('')),
          axios.get(FETCH_PERMISSION_URL),
        ]);
        setDepartments(deptRes.data.data || []);
        setPermissions(permRes.data.permissionData || []);
      } catch (error) {
        toast.error('Failed to load initial data.',
          { position: 'top-right', autoClose: 3000, transition: Slide });
      } finally {
        setPermissionsLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  useEffect(() => {
    const fetchRoleForDept = async () => {
      if (selectedDept && deptId !== 'new') {
        try {
          const res = await axios.get(FETCH_ROLES_URL(selectedDept));
          const role = res.data.data?.[0];
          if (role) {
            setExistingRole(role);
            setRoleName(role.name);
            setPermissionToggles(role.permissions?.map(p => p._id));
          }
        } catch (err) {
          console.error('Error fetching existing role:', err);
          toast.error('Failed to fetch existing role.',
            { position: 'top-right', autoClose: 3000, transition: Slide });
        }
      }
    };
    fetchRoleForDept();
  }, [selectedDept]);

  const togglePermission = (permId) => {
    setPermissionToggles((prev) =>
      prev.includes(permId)
        ? prev.filter((id) => id !== permId)
        : [...prev, permId]
    );
  };

  const handleSubmit = async () => {
    try {
      let response;
      if (existingRole) {
        const updateBody = {
          name: roleName,
          permissions: permissionToggles,
        };
        response = await axios.put(UPDATE_ROLE_URL(existingRole._id), updateBody);
      } else {
        const createBody = {
          name: roleName,
          department: selectedDept,
          permissions: permissionToggles,
        };
        response = await axios.post(POST_ROLE_URL, createBody);
      }

      toast.success(`Role ${existingRole ? 'updated' : 'added'} successfully.`,
        {
          position: 'top-right', autoClose: 3000, transition: Slide,
          onClose: () => navigate('/rbac/roles/manage'),
        });
    } catch (err) {
      console.error('Error saving role:', err);
      if (err.response && err.response.data && err.response.data.message) {
        toast.error(err.response.data.message,
          { position: 'top-right', autoClose: 3000, transition: Slide, }
        );
      } else {
        toast.error(`Failed to ${existingRole ? 'update' : 'add'} role.`,
          { position: 'top-right', autoClose: 3000, transition: Slide, }
        );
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
                  {/* Permission */}
                  <div className="h-4 w-32 bg-gray-600 rounded"></div>

                  {/*  Description*/}
                  <div className="h-4 w-[32rem] bg-gray-700 rounded"></div>
                  <div className="h-4 w-[32rem] bg-gray-700 rounded"></div>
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
    <div className="p-6 max-w-3xl mx-auto">
      <ToastContainer />
      <button onClick={() => navigate('/rbac/roles')} className="text-blue-500 mb-4">
        &larr; Back
      </button>
      <h2 className="text-2xl font-bold mb-4 text-white">{existingRole ? 'Edit Role' : 'Add Role'}</h2>

      <div className="mb-4">
        <label className="block font-semibold mb-1">Select Department</label>
        <select
          className="border p-2 w-full text-black"
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          disabled={deptId !== 'new'}
        >
          <option value="">-- Select Department --</option>
          {departments.map((dept) => (
            <option key={dept._id} value={dept._id}>
              {dept.name}
            </option>
          ))}
        </select>
      </div>

      <input
        className="border h-9 p-2 w-full mb-4 text-black"
        value={roleName}
        onChange={(e) => setRoleName(e.target.value)}
        placeholder="Role Name"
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

                {/* Permissions inside category */}
                <div className="space-y-3">
                  {perms.map((perm) => (
                    <div
                      key={perm._id}
                      className="flex items-start justify-between gap-4"
                    >
                      {/* Name + Description */}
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
          {existingRole ? 'Update Role' : 'Add Role'}
        </button>
      </div>
    </div>
  );
}

export default AddEditRoles;
