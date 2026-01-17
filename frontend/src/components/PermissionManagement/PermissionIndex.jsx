import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Search from '../common/SearchModal';
import { FaArrowLeft } from "react-icons/fa";
import PermissionList from './PermissionList';
import AddEditPermission from './AddEditPermission';
import DeleteConfirmationModal from '../common/DeleteConfirmationModal';
import { FETCH_PERMISSION_URL } from '../../utils/urlConstants';
import { PERMISSION_DELETE_MESSAGE } from '../../utils/stringConstants';
import { toast, ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';


function PermissionIndex() {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtered, setFiltered] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [modalData, setModalData] = useState({ show: false, deleteTitle: '', deleteUrl: '' });
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [categories, setCategories] = useState([]);


  // Function to fetch and store search-based results
  const fetchPermissions = async () => {
    setLoading(true);
    try {
      const res = await axios.get(FETCH_PERMISSION_URL);
      const permissionData = res.data.permissionData;

      setPermissions(permissionData);

      //  Reset filters
      setSearchQuery('');
      setSelectedCategory('All Categories');

      //  Show all permissions
      setFiltered(permissionData);

      //  Extract unique categories
      const uniqueCategories = [
        'All Categories',
        ...Array.from(
          new Set(
            permissionData.map(p => p.category?.name).filter(Boolean)
          )
        )
      ]

      setCategories(uniqueCategories);

    } catch (error) {
      console.error('Error fetching permissions:', error);
      toast.error('Failed to fetch permissions.',
        { position: 'top-right', autoClose: 3000, transition: Slide });
    } finally {
      setLoading(false);
    }
  };

  // Hit the BE to populate the data
  useEffect(() => {
    fetchPermissions();
  }, []);


  const handleSearch = (searchQuery) => {
    setSearchQuery(searchQuery);
    applyFilters(searchQuery, selectedCategory);
  };

  const applyFilters = (searchQuery, category) => {
    let data = [...permissions];

    // Category filter
    if (category !== 'All Categories') {
      data = data.filter(
        p => p.category?.name === category
      );
    }

    // Search filter
    if (searchQuery) {
      data = data.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFiltered(data);
  };

  // Delete confirmation modal handler
  const handleDeleteConfirm = async () => {
    try {
      const response = await axios.delete(modalData.deleteUrl);
      setModalData({ show: false, deleteTitle: '', deleteUrl: '' });
      fetchPermissions();
      if (response && response.data && response.data.message) {
        toast.success(response.data.message,
          { position: 'top-right', autoClose: 3000, transition: Slide, }
        );
      } else {
        toast.success('Permission deleted successfully.',
          { position: 'top-right', autoClose: 3000, transition: Slide, }
        );
      }
    } catch (error) {
      console.error('Error deleting permission:', error);
      if (error.response && error.response.data && error.response.data.message) {
        toast.error(error.response.data.message,
          { position: 'top-right', autoClose: 3000, transition: Slide, }
        );
      } else {
        toast.error('Failed to delete permission.',
          { position: 'top-right', autoClose: 3000, transition: Slide, }
        );
      }
    }
  };

  return (
    <div className="p-4">
      <ToastContainer />
      <div className="relative flex items-center mb-5">
        <button onClick={() => navigate("/rbac")} className="text-white hover:text-gray-400 mr-4">
          <FaArrowLeft size={20} />
        </button>

        <h1 className="text-3xl font-semibold text-white m-0">
          Permission Management
        </h1>
      </div>

      {/* Search, Filter & Add option */}
      <div className="flex items-center justify-between mb-4">
        {/*  LEFT SIDE: Search + Category */}
        <div className="flex items-center gap-4">
          <Search onSearch={handleSearch} />

          {/*  Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => {
              const value = e.target.value;
              setSelectedCategory(value);
              applyFilters(searchQuery, value);
            }}
            className="w-52 bg-gray-800 text-white border border-gray-200 px-4 py-2 rounded-md"
          >

            <option value="All Categories">All Categories</option>
            {categories
              .filter(cat => cat !== 'All Categories')
              .map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
          </select>
        </div>

        <button
          onClick={() => {
            setEditData(null);
            setShowModal(true);
          }}
          className="bg-green-600 hover:bg-green-700 hover:border-white text-white px-4 py-2 rounded-md"
        >
          Add Permission
        </button>
      </div>

      {/* List of Permissions */}
      <PermissionList
        permissions={filtered}
        onEdit={(perm) => {
          setEditData(perm);
          setShowModal(true);
        }}
        setModalData={setModalData}
        loading={loading}
      />

      {/* Add/Edit Modal */}
      {showModal && (
        <AddEditPermission
          editData={editData}
          onClose={() => setShowModal(false)}
          onSuccess={fetchPermissions}
        />
      )}

      {/* Delete Confirmation Modal */}
      {modalData.show && (
        <DeleteConfirmationModal
          modalData={modalData}
          onClose={() => setModalData({ show: false, deleteTitle: '', deleteUrl: '' })}
          onDeleteConfirm={handleDeleteConfirm}
          message={PERMISSION_DELETE_MESSAGE}
        />
      )}
    </div>
  );
}

export default PermissionIndex;
