import type {
  CombinedWeatherData,
  CurrentWeather,
  CurrentWeatherUnits,
  GeocodingResult,
  WeatherResult,
} from '../types/weather'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

export async function searchCity(cityName: string): Promise<GeocodingResult | null> {
  if (!isNonEmptyString(cityName)) {
    return null
  }

  const params = new URLSearchParams({
    name: cityName.trim(),
    count: '1',
    language: 'pt',
    format: 'json',
  })

  try {
    const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`)

    if (!response.ok) {
      return null
    }

    const data: unknown = await response.json()
    if (!isRecord(data) || !Array.isArray(data.results) || data.results.length === 0) {
      return null
    }

    const result = data.results[0]
    if (
      !isRecord(result) ||
      !isNonEmptyString(result.name) ||
      !isFiniteNumber(result.latitude) ||
      !isFiniteNumber(result.longitude) ||
      !isNonEmptyString(result.country_code) ||
      !isNonEmptyString(result.timezone)
    ) {
      return null
    }

    return {
      name: result.name,
      latitude: result.latitude,
      longitude: result.longitude,
      country_code: result.country_code,
      timezone: result.timezone,
    }
  } catch {
    return null
  }
}

function isCurrentWeather(value: unknown): value is CurrentWeather {
  if (!isRecord(value)) {
    return false
  }

  return (
    isFiniteNumber(value.temperature_2m) &&
    isFiniteNumber(value.relative_humidity_2m) &&
    isFiniteNumber(value.apparent_temperature) &&
    (value.is_day === 0 || value.is_day === 1) &&
    isFiniteNumber(value.wind_speed_10m) &&
    isFiniteNumber(value.wind_direction_10m) &&
    isFiniteNumber(value.precipitation_probability)
  )
}

function isCurrentWeatherUnits(value: unknown): value is CurrentWeatherUnits {
  if (!isRecord(value)) {
    return false
  }

  const requiredUnits = [
    'temperature_2m',
    'relative_humidity_2m',
    'apparent_temperature',
    'is_day',
    'wind_speed_10m',
    'wind_direction_10m',
    'precipitation_probability',
  ] as const

  return requiredUnits.every((key) => typeof value[key] === 'string')
}

export async function getWeather(
  latitude: number,
  longitude: number,
  timezone: string,
): Promise<WeatherResult | null> {
  if (
    !isFiniteNumber(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    !isFiniteNumber(longitude) ||
    longitude < -180 ||
    longitude > 180 ||
    !isNonEmptyString(timezone)
  ) {
    return null
  }

  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      'precipitation_probability',
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'wind_speed_10m',
      'wind_direction_10m',
      'precipitation',
      'weather_code',
    ].join(','),
    timezone: timezone.trim(),
  })

  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`)

    if (!response.ok) {
      return null
    }

    const data: unknown = await response.json()
    if (
      !isRecord(data) ||
      !isCurrentWeather(data.current) ||
      !isCurrentWeatherUnits(data.current_units)
    ) {
      return null
    }

    return {
      current: data.current,
      current_units: data.current_units,
    }
  } catch {
    return null
  }
}

export async function searchWeather(cityName: string): Promise<CombinedWeatherData | null> {
  const location = await searchCity(cityName)
  if (!location) {
    return null
  }

  const weather = await getWeather(location.latitude, location.longitude, location.timezone)
  if (!weather) {
    return null
  }

  return {
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    country_code: location.country_code,
    timezone: location.timezone,
    current: weather.current,
    current_units: weather.current_units,
  }
}
