const express = require('express');
const app = express();
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

app.post('/calculate-bmi', (req, res) => {
    const form = req.body || {};
    const weight = readNumber(form.weight);
    let height = readNumber(form.height);

    if (!weight || !height) {
        return res.status(400).send(page('Enter two numbers greater than zero.'));
    }

    // Convert centimetres to metres before squaring the height.
    if (height >= 10) {
        height = height / 100;
    }

    const result = weight / (height * height);
    const bmi = Number(result.toPrecision(15)); // 18.499999999999996 becomes 18.5
    if (!Number.isFinite(bmi) || bmi <= 0) {
        return res.status(400).send(page('Check your weight and height.'));
    }

    const category = getCategory(bmi);
    let value = bmi.toFixed(2);
    // Keep 24.999 in the normal range instead of showing 25.00.
    if (getCategory(Number(value)) !== category || value === '0.00') value = bmi;

    res.send(page(`
        <p>${weight} kg at ${height} m</p>
        <h2>Your BMI is ${value}</h2>
        ${category}
    `));
});

function readNumber(text) {
    if (typeof text !== 'string') return null;
    const number = Number(text.replace(',', '.'));
    if (!Number.isFinite(number) || number <= 0) return null;
    return number;
}

function getCategory(bmi) {
    if (bmi < 18.5) return '<mark style="background: lightblue">Underweight</mark>';
    if (bmi < 25) return '<mark style="background: lightgreen">Normal weight</mark>';
    if (bmi < 30) return '<mark style="background: yellow">Overweight</mark>';
    return '<mark style="background: lightcoral">Obese</mark>';
}

function page(message) {
    return `<meta name="viewport" content="width=device-width, initial-scale=1">
            ${message}
            <p><a href="/">Back to calculator</a></p>`;
}

app.listen(3000, () => console.log('Open http://localhost:3000'));
