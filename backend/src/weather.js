const WMO_LABELS = {
  0: '晴',
  1: '大部晴朗',
  2: '多云',
  3: '阴',
  45: '雾',
  48: '雾凇',
  51: '小毛毛雨',
  53: '毛毛雨',
  55: '大毛毛雨',
  61: '小雨',
  63: '中雨',
  65: '大雨',
  71: '小雪',
  73: '中雪',
  75: '大雪',
  80: '阵雨',
  81: '中阵雨',
  82: '强阵雨',
  95: '雷暴',
}

export async function fetchWeather(city = '北京') {
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=zh&format=json`
  )
  if (!geoRes.ok) throw new Error('地理编码请求失败')
  const geo = await geoRes.json()
  const place = geo.results?.[0]
  if (!place) throw new Error(`未找到城市：${city}`)

  const { latitude, longitude, name, country } = place
  const wxRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
  )
  if (!wxRes.ok) throw new Error('天气数据请求失败')
  const wx = await wxRes.json()
  const cur = wx.current

  return {
    city: name,
    country,
    temperature: cur.temperature_2m,
    humidity: cur.relative_humidity_2m,
    windSpeed: cur.wind_speed_10m,
    description: WMO_LABELS[cur.weather_code] ?? '未知',
    unit: wx.current_units?.temperature_2m ?? '°C',
    updatedAt: cur.time,
  }
}
