const express = require('express');
const { createApplication, getApplications, updateApplication, deleteApplication, disableApplication } = require('../../controllers/centralRbacControllers/applicationController');
const applicationRouter =  express.Router();

applicationRouter.post("/", createApplication);
applicationRouter.get("/", getApplications);
applicationRouter.put("/:id", updateApplication);

// soft delete (disable)
applicationRouter.put("/:id/disable", disableApplication);

// hard delete
applicationRouter.delete("/:id", deleteApplication)

module.exports = applicationRouter;
