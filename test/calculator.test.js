const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../server');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

async function submit(fields) {
  const response = await fetch(`${baseUrl}/calculate-bmi`, {
    method: 'POST',
    body: new URLSearchParams(fields)
  });
  return { status: response.status, html: await response.text() };
}

test('GET / shows the form with both measurements and no result', async () => {
  const response = await fetch(baseUrl);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<form action="\/calculate-bmi" method="post"/);
  assert.match(html, /name="weight"/);
  assert.match(html, /name="height"/);
  assert.doesNotMatch(html, /<output/);
});

test('POST /calculate-bmi accepts commas and displays 70 / 1.75² as 22.86', async () => {
  const { status, html } = await submit({ weight: '70', height: '1,75' });
  assert.equal(status, 200);
  assert.match(html, /<output[^>]*>22\.86<\/output>/);
  assert.match(html, /class="category">Normal weight</);
});

test('Decimal inputs at the 18.5 boundary are classified correctly', async () => {
  const { html } = await submit({ weight: '59.94', height: '1.8' });
  assert.match(html, /<output[^>]*>18\.50<\/output>/);
  assert.match(html, /class="category">Normal weight</);
});

test('All four categories include the intended boundaries without gaps', async () => {
  const samples = [
    ['18.49', 'Underweight'], ['18.5', 'Normal weight'],
    ['24.9', 'Normal weight'], ['24.999', 'Normal weight'],
    ['25', 'Overweight'], ['29.9', 'Overweight'], ['29.999', 'Overweight'],
    ['30', 'Obese']
  ];
  for (const [weight, expected] of samples) {
    const { status, html } = await submit({ weight, height: '1' });
    assert.equal(status, 200);
    assert.ok(html.includes(`class="category">${expected}<`), `BMI ${weight}`);
    const displayed = html.match(/<output[^>]*>([^<]+)</)[1];
    assert.equal(Number(displayed), Number(weight));
  }
});

test('Missing, zero, negative and non-finite inputs return HTTP 400', async () => {
  const { html, status } = await submit({});
  assert.equal(status, 400);
  assert.match(html, /id="weight-error"/);
  assert.match(html, /id="height-error"/);

  for (const field of ['weight', 'height']) {
    for (const invalid of [' ', '0', '-1', 'NaN', 'Infinity', '70kg', '9'.repeat(310)]) {
      const response = await submit({ weight: '70', height: '1.75', [field]: invalid });
      assert.equal(response.status, 400, `${field} = ${invalid}`);
      assert.ok(response.html.includes(`id="${field}-error"`));
      assert.doesNotMatch(response.html, /<output/);
    }
  }
});

test('An invalid weight preserves the valid height for correction', async () => {
  const { html } = await submit({ weight: 'abc', height: '1.72' });
  assert.match(html, /value="1.72"/);
  assert.doesNotMatch(html, /id="height-error"/);
});

test('An unrepresentable BMI returns a calculation range error', async () => {
  const { status, html } = await submit({ weight: '70', height: '0.' + '0'.repeat(200) + '1' });
  assert.equal(status, 400);
  assert.match(html, /outside the calculation range/);
});
