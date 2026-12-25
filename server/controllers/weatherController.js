import Weather from '../models/WeatherRecord.js'

export async function receiveWeatherData(req, res) {
    try {
        const { stationId, temperature, humidity, windSpeed, pressure, location, condition, timestamp } = req.body

        const weather = new Weather({
            stationId,
            temperature,
            humidity,
            windSpeed,
            pressure,
            location,
            condition,
            timestamp
        })

        await weather.save()

        res.status(201).json({ message: 'Data saved successfully' })
    } catch (err) {
        res.status(500).json({ message: 'Error saving weather data' })
    }
}

export async function getWeatherData(req, res) {
    try {
        const data = await Weather.find().sort({ timestamp: -1 }).limit(1)
        res.status(200).json(data[0] || {})
    } catch (err) {
        res.status(500).json({ message: 'Error fetching weather data' })
    }
}
