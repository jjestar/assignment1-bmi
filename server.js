const express = require('express');
const path = require('node:path');
const { ranges, parseMeasurement, calculateBMI } = require('./bmi');

const app = express();
const port = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.locals.ranges = ranges;
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.render('index', { fields: {}, errors: {}, result: null });
});

app.post('/calculate-bmi', (req, res) => {
  const body = req.body || {};
  const fields = {
    weight: typeof body.weight === 'string' ? body.weight.trim() : '',
    height: typeof body.height === 'string' ? body.height.trim() : ''
  };
  const weight = parseMeasurement(fields.weight);
  const height = parseMeasurement(fields.height);
  const errors = {};
  if (weight === null) errors.weight = 'Enter a weight above 0 kg, for example 70.';
  if (height === null) errors.height = 'Enter a height above 0 m, for example 1.75.';

  let result = null;
  if (weight !== null && height !== null) {
    result = calculateBMI(weight, height);
    if (!result) errors.height = 'These numbers are outside the calculation range.';
  }

  res.status(result ? 200 : 400).render('index', { fields, errors, result });
});

if (require.main === module) {
  app.listen(port, () => console.log(`BMI Calculator running at http://localhost:${port}`));
}

module.exports = app;
