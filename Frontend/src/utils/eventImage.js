const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const apiOrigin = apiBaseUrl.replace(/\/api\/?$/, '')

export const getEventImageUrl = (imageUrl) => {
  if (!imageUrl) return ''
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl
  return `${apiOrigin}${imageUrl}`
}
