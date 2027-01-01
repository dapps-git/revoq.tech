const Application = require('../models/Application');

// @desc    Submit a job application
// @route   POST /api/applications
const createApplication = async (req, res) => {
  try {
    const { jobId, position, workMode, name, phone, address } = req.body;
    const application = new Application({
      jobId,
      position,
      workMode: workMode || '',
      name,
      phone,
      address,
    });
    const created = await application.save();
    res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all job applications
// @route   GET /api/applications
const getApplications = async (req, res) => {
  try {
    const applications = await Application.find({}).sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a job application
// @route   DELETE /api/applications/:id
const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (application) {
      await application.deleteOne();
      res.json({ message: 'Application removed' });
    } else {
      res.status(404).json({ message: 'Application not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createApplication,
  getApplications,
  deleteApplication,
};

