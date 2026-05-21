const API_BASE = import.meta.env.VITE_API_BASE || '/api'
const STATIC = import.meta.env.VITE_STATIC_MODE === 'true'
const DATA_BASE = `${import.meta.env.BASE_URL}data`

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || `请求失败: ${res.status}`)
  }
  return res.json()
}

async function loadStatic(name) {
  const res = await fetch(`${DATA_BASE}/${name}`)
  if (!res.ok) throw new Error(`静态数据 ${name} 未找到`)
  return res.json()
}

export function fetchPosts(params = {}) {
  if (STATIC) {
    return loadStatic('posts-index.json').then((posts) => {
      let list = [...posts]
      if (params.tag) list = list.filter((p) => p.tags?.includes(params.tag))
      if (params.q) {
        const kw = params.q.toLowerCase()
        list = list.filter(
          (p) =>
            p.title.toLowerCase().includes(kw) ||
            p.summary.toLowerCase().includes(kw)
        )
      }
      return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    })
  }
  const query = new URLSearchParams()
  if (params.tag) query.set('tag', params.tag)
  if (params.q) query.set('q', params.q)
  const qs = query.toString()
  return request(`/posts${qs ? `?${qs}` : ''}`)
}

export function fetchPost(id) {
  if (STATIC) return loadStatic('posts-full.json').then((posts) => {
    const post = posts.find((p) => p.id === id)
    if (!post) throw new Error('文章不存在')
    return post
  })
  return request(`/posts/${id}`)
}

export function fetchTags() {
  if (STATIC) {
    return loadStatic('posts-index.json').then((posts) => {
      const set = new Set()
      posts.forEach((p) => p.tags?.forEach((t) => set.add(t)))
      return [...set].sort()
    })
  }
  return request('/tags')
}

export function fetchSearchIndex() {
  if (STATIC) return loadStatic('search-index.json')
  return request('/search-index')
}

export function fetchStats() {
  if (STATIC) return Promise.reject(new Error('static'))
  return request('/stats')
}

export async function recordView(body) {
  if (STATIC) return null
  try {
    return await request('/stats/view', {
      method: 'POST',
      body: JSON.stringify(body),
    })
  } catch {
    return null
  }
}

export function createPost(data, adminKey) {
  const headers = {}
  if (adminKey) headers['X-Admin-Key'] = adminKey
  return request('/posts', {
    method: 'POST',
    headers,
    body: JSON.stringify(data),
  })
}

export function fetchComments(postId) {
  if (STATIC) return Promise.resolve([])
  return request(`/posts/${postId}/comments`)
}

export function createComment(postId, data) {
  if (STATIC) {
    return Promise.reject(new Error('静态站点无法发表评论，请连接后端 API'))
  }
  return request(`/posts/${postId}/comments`, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function fetchWeather(city) {
  if (STATIC) {
    return Promise.reject(new Error('static'))
  }
  const qs = city ? `?city=${encodeURIComponent(city)}` : ''
  return request(`/weather${qs}`)
}
