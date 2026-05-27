const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

export const api = {
  async getForums() {
    const res = await fetch(`${API_URL}/forums`)
    if (!res.ok) throw new Error('Failed to fetch forums')
    return { data: await res.json(), error: null }
  },

  async getForumByCategory(category) {
    const res = await fetch(`${API_URL}/forums/${category}`)
    if (!res.ok) return { data: null, error: { message: 'Category not found' } }
    return { data: await res.json(), error: null }
  },

  async getPosts(category) {
    const res = await fetch(`${API_URL}/forums/${category}/posts`)
    if (!res.ok) return { data: null, error: { message: 'Failed to fetch posts' } }
    return { data: await res.json(), error: null }
  },

  async createPost(category, { comment, image_url, username }) {
    const res = await fetch(`${API_URL}/forums/${category}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ comment, image_url, username })
    })
    if (!res.ok) return { error: { message: 'Failed to create post' } }
    return { data: await res.json(), error: null }
  },

  async updatePost(id, updates) {
    const res = await fetch(`${API_URL}/posts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    })
    if (!res.ok) return { error: { message: 'Failed to update post' } }
    return { data: await res.json(), error: null }
  },

  async deletePost(id) {
    const res = await fetch(`${API_URL}/posts/${id}`, { method: 'DELETE' })
    if (!res.ok) return { error: { message: 'Failed to delete post' } }
    return { error: null }
  }
}
