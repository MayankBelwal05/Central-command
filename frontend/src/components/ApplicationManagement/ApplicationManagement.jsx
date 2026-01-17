import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, Slide, ToastContainer } from "react-toastify";
import { FaArrowLeft } from "react-icons/fa";
import { FETCH_APPLICATION_URL, CREATE_APPLICATION_URL, UPDATE_APPLICATION_URL, DELETE_APPLICATION_URL, DISABLE_APPLICATION_URL } from "../../utils/urlConstants";
import DeleteConfirmationModal from "../common/DeleteConfirmationModal";
import { MdDelete } from "react-icons/md";
import { APPLICATION_DELETE_MESSAGE } from "../../utils/stringConstants";

function ApplicationManagement() {
    const navigate = useNavigate();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        appKey: "",
        description: "",
        status: "ACTIVE",
    });

    const [editingId, setEditingId] = useState(null);
    const [modalData, setModalData] = useState({
        show: false,
        deleteTitle: "",
        deleteUrl: "",
    });

    const isFormDirty =
        editingId ||
        formData.name ||
        formData.description ||
        formData.appKey !== "" ||
        formData.status !== "ACTIVE";


    const fetchApplications = async () => {
        try {
            setLoading(true);
            const res = await axios.get(FETCH_APPLICATION_URL());
            setApplications(res.data?.data || []);
        } catch (error) {
            console.error("Error fetching applications:", error);
            toast.error("Failed to fetch applications.", {
                position: "top-right", autoClose: 3000, transition: Slide,
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    const generateAppKey = (value) => {
        return value
            .trim()
            .toUpperCase()
            .replace(/[^A-Z0-9\s]/g, "")
            .replace(/\s+/g, "_");
    };

    const handleSubmit = async () => {
        try {
            if (!formData.name) {
                toast.error("Application Name is required.", {
                    position: "top-right", autoClose: 3000, transition: Slide,
                });
                return;
            }

            if (editingId) {
                await axios.put(UPDATE_APPLICATION_URL(editingId), formData);
                toast.success("Application updated successfully.", {
                    position: "top-right", autoClose: 3000, transition: Slide,
                });
            } else {
                await axios.post(CREATE_APPLICATION_URL(), formData);
                toast.success("Application created successfully.", {
                    position: "top-right", autoClose: 3000, transition: Slide,
                });
            }

            resetForm();
            fetchApplications();
        } catch (error) {
            console.error("Error saving application:", error);
            toast.error("Failed to save application.", {
                position: "top-right", autoClose: 3000, transition: Slide,
            });
        }
    };

    const handleEdit = (app) => {
        setEditingId(app._id);
        setFormData({
            name: app.name,
            appKey: app.appKey,
            description: app.description || "",
            status: app.status,
        });
    };

    const handleDisable = async (id, status) => {
        if (status === "INACTIVE") return;

        try {
            await axios.put(DISABLE_APPLICATION_URL(id));
            toast.success("Application disabled successfully.", {
                position: "top-right", autoClose: 3000, transition: Slide,
            });
            fetchApplications();
        } catch (error) {
            toast.error("Failed to disable application.", {
                position: "top-right", autoClose: 3000, transition: Slide,
            });
        }
    };

    const confirmDelete = async () => {
        try {
            await axios.delete(modalData.deleteUrl);
            toast.success("Application deleted permanently.", {
                position: "top-right", autoClose: 3000, transition: Slide,
            });
            fetchApplications();
        } catch (error) {
            toast.error("Failed to delete application.", {
                position: "top-right", autoClose: 3000, transition: Slide,
            });
        } finally {
            setModalData({ show: false, deleteTitle: "", deleteUrl: "" });
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData({ name: "", appKey: "", description: "", status: "ACTIVE", });
    };

    return (
        <div className="p-5 text-sm">
            <ToastContainer />
            {/* HEADER */}
            <div className="relative flex items-center mb-6">
                <button onClick={() => navigate(-1)} className="text-white hover:text-gray-400 mr-4">
                    <FaArrowLeft size={20} />
                </button>
                <h1 className="text-3xl font-semibold text-white m-0"> Application Management </h1>
            </div>

            {/* FORM */}
            <div className="bg-gray-800 p-3 rounded-lg border border-gray-500 mb-6">
                <div className="grid grid-cols-[1fr_120px] gap-3 items-stretch">

                    {/* LEFT COLUMN */}
                    <div className="flex flex-col gap-2">

                        {/* ROW 1: NAME | KEY | STATUS */}
                        <div className="grid grid-cols-3 gap-4">
                            <input
                                className="border rounded p-2 bg-gray-900 text-white"
                                placeholder="Application Name"
                                value={formData.name}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setFormData((prev) => ({
                                        ...prev,
                                        name: value,
                                        appKey: editingId ? prev.appKey : generateAppKey(value),
                                    }));
                                }}
                            />

                            <input
                                className="border rounded p-2 bg-gray-700 text-gray-300 cursor-not-allowed"
                                placeholder="Application Key"
                                value={formData.appKey}
                                disabled
                            />

                            <select
                                className="border rounded p-2 bg-gray-900 text-white"
                                value={formData.status}
                                onChange={(e) =>
                                    setFormData({ ...formData, status: e.target.value })
                                }
                            >
                                <option value="ACTIVE">ACTIVE</option>
                                <option value="INACTIVE">INACTIVE</option>
                            </select>
                        </div>

                        {/* ROW 2: DESCRIPTION */}
                        <textarea
                            className="w-full border rounded p-2 bg-gray-900 text-white resize-none"
                            placeholder="Application Description"
                            rows={1}
                            value={formData.description}
                            onChange={(e) =>
                                setFormData({ ...formData, description: e.target.value })
                            }
                        />
                    </div>

                    <div className="flex flex-col items-center justify-center gap-2">

                        {/* CREATE / UPDATE */}
                        <button
                            onClick={handleSubmit}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg px-8 py-3 shadow-md transition w-full"
                        >
                            {editingId ? "Update" : "Create"}
                        </button>

                        {/* CLEAR / CANCEL */}
                        {isFormDirty && (
                            <button
                                onClick={resetForm}
                                className="bg-gray-500 border border-gray-300 hover:bg-gray-700 text-white font-semibold rounded-lg px-6 py-2 shadow-md transition w-full"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* TABLE */}
            <div className="bg-gray-900 p-3 rounded-md shadow-lg border border-gray-500 overflow-x-auto">
                <table className="w-full text-left text-gray-300">
                    <thead>
                        <tr className="bg-teal-600 text-gray-200 text-sm">
                            <th className="p-2">Sr. No</th>
                            <th className="p-2">Name</th>
                            <th className="p-2">App Key</th>
                            <th className="p-2">Status</th>
                            <th className="p-2 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {applications.map((app, index) => (
                            <tr key={app._id}
                                className="hover:bg-gray-800 border-b border-gray-700"
                            >
                                <td className="p-2 font-semibold">{index + 1}.</td>
                                <td className="p-2">{app.name}</td>
                                <td className="p-2">{app.appKey}</td>
                                <td className={`p-2 font-semibold ${app.status === "ACTIVE"
                                    ? "text-green-500" : "text-red-500"}`} >
                                    {app.status}
                                </td>
                                <td className="p-2">
                                    <div className="flex items-center justify-center gap-3">
                                        {/* EDIT */}
                                        <button
                                            onClick={() => handleEdit(app)}
                                            className="px-3 h-9 border rounded-md text-blue-400 hover:bg-blue-600 hover:text-white transition text-xs"
                                        >
                                            Edit
                                        </button>
                                        {/* DISABLE */}
                                        <button
                                            onClick={() => handleDisable(app._id, app.status)}
                                            disabled={app.status === "INACTIVE"}
                                            className={`px-3 h-9 border rounded-md transition text-xs ${app.status === "INACTIVE"
                                                ? "opacity-40 cursor-not-allowed text-gray-400"
                                                : "text-orange-500 hover:bg-orange-600 hover:text-white"
                                                }`}
                                        >
                                            Disable
                                        </button>

                                        {/* HARD DELETE */}
                                        <button
                                            onClick={() =>
                                                setModalData({
                                                    show: true,
                                                    deleteTitle: app.name,
                                                    deleteUrl: DELETE_APPLICATION_URL(app._id),
                                                })}
                                            className="flex items-center justify-center w-9 h-9 border rounded-md text-red-600 hover:bg-red-600 hover:text-white transition"
                                            title="Delete permanently"
                                        >
                                            <MdDelete className="w-5 h-5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {loading && (
                    <p className="text-gray-400 mt-3">Loading applications...</p>
                )}
            </div>
            {modalData.show && (
                <DeleteConfirmationModal
                    modalData={modalData}
                    onClose={() => setModalData({ show: false, deleteTitle: '', deleteUrl: '' })}
                    onDeleteConfirm={confirmDelete}
                    message={APPLICATION_DELETE_MESSAGE}
                />
            )}
        </div>
    );
}

export default ApplicationManagement;
