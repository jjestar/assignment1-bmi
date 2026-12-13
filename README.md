# Assignment 1 — BMI Calculator

**Serikov Dias** · **SE-2513**

I used Node.js and Express to build a calculator that shows your body mass index (BMI) and weight category.

## 1. Start the server

```sh
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000).

![Express server setup](docs/screenshots/server.png)

## 2. Fill in the form

`GET /` shows the form. Enter your weight in kilograms and height in metres.

![BMI form](docs/screenshots/form.png)

## 3. Check the input

`POST /calculate-bmi` checks both numbers. If a field is empty, zero or negative, the form shows an error.

![Invalid weight and height](docs/screenshots/validation.png)

## 4. Calculate BMI

The server divides weight by height squared. For 70 kg and 1.75 m, the result is **22.86 (Normal weight)**.

![BMI result](docs/screenshots/result.png)

## What I learned

I learned how to read form data with `req.body` and return the result as HTML. All seven [tests](docs/screenshots/tests.png) passed.
