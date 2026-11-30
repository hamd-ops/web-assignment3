const express = require('express');
const router = express.Router();
const Service = require('../models/service');

router.get('/', async (req, res, next) => {
  try {
    const services = await Service.find().sort({ serviceDate: -1 });
    res.render('Services/list', { title: 'Service History', services });
  } catch (error) {
    next(error);
  }
});

router.use((req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }

  return res.status(401).send('Please sign in to add, edit or delete a service.');
});

router.get('/add', (req, res) => {
  res.render('Services/add', { title: 'Add Service' });
});
router.post('/add', async (req, res, next) => {
  try {
    const { serviceType, serviceDate, mileageKm, notes } = req.body;
    await Service.create({ serviceType, serviceDate, mileageKm, notes });
    res.redirect('/services');
  } catch (error) {
    next(error);
  }
});
// Load the selected maintenance record into the edit form.
router.get('/edit/:id', async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).send('Service record not found.');
    }

    res.render('Services/edit', { title: 'Edit Service', service });
  } catch (error) {
    next(error);
  }
});

// Save changes to the same record.
router.post('/edit/:id', async (req, res, next) => {
  try {
    const { serviceType, serviceDate, mileageKm, notes } = req.body;
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { serviceType, serviceDate, mileageKm, notes },
      { runValidators: true }
    );
    if (!service) {
      return res.status(404).send('Service record not found.');
    }
    res.redirect('/services');
  } catch (error) {
    next(error);
  }
});

router.post('/delete/:id', async (req, res, next) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);

    if (!service) {
      return res.status(404).send('Service record not found.');
    }

    res.redirect('/services');
  } catch (error) {
    next(error);
  }
});
module.exports = router;