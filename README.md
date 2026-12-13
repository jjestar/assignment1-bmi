# Assignment 1 — BMI Calculator

**Serikov Dias, SE-2513**

The goal was to build a BMI calculator using Node.js and Express.

## 1. Start the server

```sh
npm install
npm start
```

Open [localhost:3000](http://localhost:3000).

![Express server setup](docs/screenshots/server.png)

## 2. Fill in the form

`GET /` opens the form. Enter your weight in kilograms and height in metres.

![BMI form](docs/screenshots/form.png)

## 3. Check the input

`POST /calculate-bmi` checks that both numbers are greater than zero. If the input is invalid, the server shows an error.

![Invalid weight and height](docs/screenshots/validation.png)

## 4. Calculate BMI

The formula is `BMI = weight / (height * height)`. For 70 kg and 1.75 m, the result is **22.86 (Normal weight)**.

![BMI result](docs/screenshots/result.png)

## Summary

The form sends two values to Express. The server reads them from `req.body`, checks them and returns the BMI and category.

AI Usage: AI was used to write readme, debug code and to summarize lectures
