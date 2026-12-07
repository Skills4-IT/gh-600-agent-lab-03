import { test } from 'node:test';
import assert from 'node:assert/strict';
import { berekenVergoeding, vergoedeKilometers, parseBedrag, VergoedingFout } from '../src/vergoeding/bereken.js';

test('maaltijd onder het maximum wordt volledig vergoed', () => {
  const { uitTeKeren } = berekenVergoeding({ categorie: 'maaltijd', bedrag: 18.5 });
  assert.equal(uitTeKeren, 18.5);
});

test('nul kilometer geeft geen vergoeding', () => {
  assert.equal(vergoedeKilometers(0), 0);
});

test('maximaal 150 kilometer per declaratie', () => {
  assert.equal(vergoedeKilometers(200), 150);
});

for (const [kilometers, verwacht, bedrag] of [
  [1, 1, 0.23],
  [10, 10, 2.3],
  [149, 149, 34.27],
  [150, 150, 34.5],
  [151, 150, 34.5],
]) {
  test(`${kilometers} kilometer levert ${verwacht} vergoede kilometers op`, () => {
    assert.equal(vergoedeKilometers(kilometers), verwacht);
    const vergoeding = berekenVergoeding({ categorie: 'kilometers', kilometers });
    assert.equal(vergoeding.opbouw.vergoedeKilometers, verwacht);
    assert.equal(vergoeding.uitTeKeren, bedrag);
  });
}

test('bedrag met een komma wordt goed gelezen', () => {
  assert.equal(parseBedrag('12,50'), 12.5);
});

test('euroteken en spaties worden genegeerd', () => {
  assert.equal(parseBedrag(' € 7,95'), 7.95);
});

test('maaltijd boven het maximum wordt afgetopt, ov niet', () => {
  const maaltijd = berekenVergoeding({ categorie: 'maaltijd', bedrag: 45 });
  assert.equal(maaltijd.uitTeKeren, 30);
  assert.equal(maaltijd.opbouw.afgetopt, true);
  assert.equal(berekenVergoeding({ categorie: 'ov', bedrag: 45 }).uitTeKeren, 45);
});

test('goedkeuring volgt het afgeronde uit te keren bedrag', () => {
  for (const [bedrag, uitTeKeren, goedkeuring] of [
    [250, 250, 'teamleider'],
    [250.01, 250.01, 'manager'],
    [250.004, 250, 'teamleider'],
    [250.006, 250.01, 'manager'],
  ]) {
    const resultaat = berekenVergoeding({ categorie: 'ov', bedrag });
    assert.equal(resultaat.uitTeKeren, uitTeKeren);
    assert.equal(resultaat.opbouw.goedkeuring, goedkeuring);
  }
});

test('goedkeuring volgt het bedrag na aftopping per categorie', () => {
  const hotel = berekenVergoeding({ categorie: 'hotel', bedrag: 300 });
  assert.equal(hotel.uitTeKeren, 250);
  assert.equal(hotel.opbouw.afgetopt, true);
  assert.equal(hotel.opbouw.goedkeuring, 'teamleider');

  const opleiding = berekenVergoeding({ categorie: 'opleiding', bedrag: 1000 });
  assert.equal(opleiding.uitTeKeren, 1000);
  assert.equal(opleiding.opbouw.goedkeuring, 'manager');
});

test('kilometervergoeding bevat het goedkeuringsniveau', () => {
  for (const [kilometers, uitTeKeren] of [[1, 0.23], [151, 34.5], [200, 34.5]]) {
    const resultaat = berekenVergoeding({ categorie: 'kilometers', kilometers });
    assert.equal(resultaat.uitTeKeren, uitTeKeren);
    assert.equal(resultaat.opbouw.goedkeuring, 'teamleider');
  }
});

test('onbekende categorie wordt geweigerd', () => {
  assert.throws(() => berekenVergoeding({ categorie: 'cadeau', bedrag: 20 }), VergoedingFout);
});

test('bedrag van nul wordt geweigerd', () => {
  assert.throws(() => berekenVergoeding({ categorie: 'hotel', bedrag: '0,00' }), VergoedingFout);
});
