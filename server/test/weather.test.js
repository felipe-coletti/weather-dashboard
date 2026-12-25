import assert from 'node:assert/strict'
import { after, afterEach, before, mock, test } from 'node:test'
import express from 'express'
import Weather from '../models/WeatherRecord.js'
import weatherRoutes from '../routes/weatherRoutes.js'

const reading = {
    location: 'My Backyard',
    condition: 'Sunny',
    temperature: 26.4,
    humidity: 50,
    windSpeed: 12,
    pressure: 1013
}

let server
let url

before(async () => {
    const app = express().use(express.json()).use('/api', weatherRoutes)

    await new Promise((resolve) => {
        server = app.listen(0, '127.0.0.1', resolve)
    })
    url = `http://127.0.0.1:${server.address().port}/api/weather`
})

after(() => server.close())
afterEach(() => mock.restoreAll())

// Validates as the real save does, but keeps the record instead of writing it
function simulateSave() {
    const saved = []

    mock.method(Weather.prototype, 'save', async function () {
        await this.validate()
        saved.push(this.toObject())
    })

    return saved
}

function send(body) {
    return fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    })
}

test('saves a reading without a stationId', async () => {
    const saved = simulateSave()

    assert.equal((await send(reading)).status, 201)
    assert.equal(saved[0].temperature, 26.4)
})

test('saves the stationId when it is sent', async () => {
    const saved = simulateSave()

    assert.equal((await send({ ...reading, stationId: 'roof' })).status, 201)
    assert.equal(saved[0].stationId, 'roof')
})

test('refuses an invalid reading and says which fields are wrong', async () => {
    const saved = simulateSave()
    const response = await send({ ...reading, temperature: undefined, humidity: 'wet' })
    const { message } = await response.json()

    assert.equal(response.status, 400)
    assert.match(message, /temperature/)
    assert.match(message, /humidity/)
    assert.equal(saved.length, 0)
})

test('answers 500 when the database fails', async () => {
    mock.method(Weather.prototype, 'save', async () => {
        throw new Error('connection lost')
    })

    assert.equal((await send(reading)).status, 500)
})

test('returns the reading with the latest timestamp', async () => {
    const sort = mock.fn(() => ({ limit: async () => [reading] }))

    mock.method(Weather, 'find', () => ({ sort }))

    const response = await fetch(url)

    assert.deepEqual(await response.json(), reading)
    assert.deepEqual(sort.mock.calls[0].arguments, [{ timestamp: -1 }])
})
