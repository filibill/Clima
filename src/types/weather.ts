export interface GeocodingResult {
  name: string
  latitude: number
  longitude: number
  country_code: string
  timezone: string
}

export interface GeocodingResponse {
  results?: GeocodingResult[]
}

export interface CurrentWeather {
  temperature_2m: number
  relative_humidity_2m: number
  apparent_temperature: number
  is_day: 0 | 1
  wind_speed_10m: number
  wind_direction_10m: number
  precipitation_probability: number
  precipitation?: number
  weather_code?: number
}

export interface CurrentWeatherUnits {
  temperature_2m: string
  relative_humidity_2m: string
  apparent_temperature: string
  is_day: string
  wind_speed_10m: string
  wind_direction_10m: string
  precipitation_probability: string
  precipitation?: string
  weather_code?: string
}

export interface WeatherResult {
  current: CurrentWeather
  current_units: CurrentWeatherUnits
}

export interface ForecastResponse {
  current?: CurrentWeather
  current_units?: CurrentWeatherUnits
}

export interface CombinedWeatherData {
  name: string
  latitude: number
  longitude: number
  country_code: string
  timezone: string
  current: CurrentWeather
  current_units: CurrentWeatherUnits
}
