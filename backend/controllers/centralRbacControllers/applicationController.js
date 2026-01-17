const Application = require("../../models/Application");

// CREATE
const createApplication = async (req, res) => {
    try {
        const { name, appKey, description } = req.body;

        if (!name || !appKey) {
            return res.status(400).json({ message: "Name and appKey are required" });
        }

        const exists = await Application.findOne({ appKey });
        if (exists) {
            return res.status(409).json({ message: "Application already exists" });
        }

        const app = await Application.create({
            name,
            appKey,
            description,
        });

        res.status(201).json({ data: app });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

// READ ALL
const getApplications = async (req, res) => {
    const apps = await Application.find().sort({ createdAt: 1 });
    res.json({ data: apps });
};

// UPDATE (EDIT / ENABLE )
const updateApplication = async (req, res) => {
  const { id } = req.params;

  const app = await Application.findByIdAndUpdate(
    id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!app) {
    return res.status(404).json({ message: "Application not found" });
  }

  res.json({ data: app });
};

// SOFT DELETE (DISABLE)
const disableApplication = async (req, res) => {
  const { id } = req.params;

  const app = await Application.findByIdAndUpdate(
    id,
    { status: "INACTIVE" },
    { new: true }
  );

  if (!app) {
    return res.status(404).json({ message: "Application not found" });
  }

  res.json({ message: "Application disabled successfully" });
};

// HARD DELETE (PERMANENT)
const deleteApplication = async (req, res) => {
  const { id } = req.params;

  const app = await Application.findByIdAndDelete(id);

  if (!app) {
    return res.status(404).json({ message: "Application not found" });
  }

  res.json({ message: "Application permanently deleted" });
};


module.exports = {
    createApplication,
    getApplications,
    updateApplication,
    disableApplication,
    deleteApplication,
};
