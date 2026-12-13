# Assignment 1 — BMI Calculator with Routing in Node.js

**Student** — [Full name]

**Group** — [Group number]

## Objective

Build an Express service that receives two measurements, validates them on the server and returns an adult body mass index (BMI) with its category. The browser submits a standard HTML form. Node.js performs the calculation and renders the response.

## Run locally

The project was tested with Node.js 24 and npm 11. From the project directory, run the following commands.

```sh
npm ci
npm start
```

Open [http://localhost:3000](http://localhost:3000). Enter `70` for weight and `1.75` for height, then select **Calculate BMI**. The expected result is **22.86 kg/m² — Normal weight**. Use **Start over** to clear the form.

## Implementation report

### 1. Set up the Node.js project

`npm init -y` created `package.json`. The two runtime dependencies are Express for HTTP routing and EJS for rendering HTML. `npm start` runs `server.js`, and `npm test` runs the built-in Node.js test runner. The lockfile records the dependency versions used by `npm ci`.

![Project scripts and dependencies in package.json](docs/screenshots/package.png)

### 2. Configure the Express server

[`server.js`](server.js) listens on port `3000`. It registers `express.urlencoded({ extended: true })` before the routes so that Express can read form submissions through `req.body`. The static middleware serves the stylesheet, illustrations and font from `public/`.

![Express setup, form parsing middleware and GET handler](docs/screenshots/server.png)

### 3. Display the form with `GET /`

The GET handler renders [`views/index.ejs`](views/index.ejs) with empty fields. Each input has a label, a unit and an example. The form sends `weight` in kilograms and `height` in metres to `POST /calculate-bmi`.

![The calculator's initial form and adult BMI ranges](docs/screenshots/form.png)

### 4. Validate a submission on the server

The POST handler receives the values as strings. [`parseMeasurement`](bmi.js) trims spaces, accepts a decimal point or comma, and checks that each value is a finite number greater than zero. For instance, `1,75` becomes `1.75` and `70kg` is rejected.

Submitting `weight=-5&height=0` returns **HTTP 400**. Both fields keep their input and show an error. The server skips the calculation, avoiding division by zero. A corrected submission can use the same form.

<img src="docs/screenshots/validation.png" width="480" alt="Errors under the negative weight and zero height inputs">

### 5. Calculate BMI and choose a category

[`calculateBMI`](bmi.js) divides weight by the square of height. It finds the first range whose upper bound exceeds the computed BMI, then formats the result for display.

| BMI in kg/m² | Category | Colour |
| --- | --- | --- |
| BMI < 18.5 | Underweight | Blue |
| 18.5 ≤ BMI < 25 | Normal weight | Green |
| 25 ≤ BMI < 30 | Overweight | Yellow |
| BMI ≥ 30 | Obese | Red |

The assignment leaves gaps from 24.9 up to 25 and from 29.9 up to 30. Using 25 and 30 as exclusive upper bounds closes both gaps. For example, 24.99 belongs to Normal weight and 25.00 belongs to Overweight.

![Measurement validation, BMI formula and category selection in bmi.js](docs/screenshots/bmi.png)

### 6. Return the result with `POST /calculate-bmi`

For `weight=70&height=1.75`, the middleware sets `req.body.weight` to `"70"` and `req.body.height` to `"1.75"`. The handler converts both strings to numbers and calculates `70 ÷ (1.75 × 1.75) ≈ 22.86`. The server returns **HTTP 200** with the value, a green marker on the scale and the label **Normal weight**. The user can edit either field and calculate again.

![Successful submission with a BMI of 22.86 in the normal range](docs/screenshots/result.png)

### 7. Adapt the layout for phones

[`public/style.css`](public/style.css) uses a two-column grid on wide screens. At 760 pixels and below, the result moves above the form. The mobile example uses 81 kg and `1,80` m. The result of 25.00 falls exactly on the first value in the yellow range.

<img src="docs/screenshots/mobile-form.png" width="300" alt="Mobile form with both fields visible"> <img src="docs/screenshots/mobile-result.png" width="300" alt="Mobile result with a BMI of 25.00 at the start of the yellow range">

### 8. Verify the HTTP responses

Run `npm test` from the project directory. The [seven tests](test/calculator.test.js) start the Express app on a temporary port and submit real HTTP requests. They check the initial page, decimal input, category boundaries, missing or invalid measurements, preservation of valid input and values outside the calculation range.

![Node.js test output showing seven passes and zero failures](docs/screenshots/tests.png)

## Reflection

The most useful test case was 59.94 kg at 1.80 m. The exact BMI is 18.5, but JavaScript initially returned `18.499999999999996`. The number on screen would have rounded to 18.50 while the label still said Underweight. Normalising the calculation to 15 significant digits before classification fixed this case. Keeping the formula in `bmi.js` made it possible to investigate the issue independently of the route and the page layout.
