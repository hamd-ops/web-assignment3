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
module.exports = router;