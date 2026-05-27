import express from 'express'
import cors from 'cors'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DB_PATH = join(__dirname, 'db.json')

function loadDb() {
  if (!existsSync(DB_PATH)) {
    const initial = {
      forums: [
        { id: 1, title: 'Weightlifting', content: 'Discuss all things weightlifting', category: 'weightlifting', created_at: new Date().toISOString() },
        { id: 2, title: 'Running', content: 'For runners of all levels', category: 'running', created_at: new Date().toISOString() },
        { id: 3, title: 'Yoga', content: 'Mind and body wellness', category: 'yoga', created_at: new Date().toISOString() },
        { id: 4, title: 'Cycling', content: 'Road and mountain biking', category: 'cycling', created_at: new Date().toISOString() },
        { id: 5, title: 'Swimming', content: 'Pool and open water', category: 'swimming', created_at: new Date().toISOString() }
      ],
      posts: [],
      nextPostId: 1
    }
    writeFileSync(DB_PATH, JSON.stringify(initial, null, 2))
    return initial
  }
  return JSON.parse(readFileSync(DB_PATH, 'utf-8'))
}

function saveDb(db) {
  writeFileSync(DB_PATH, JSON.stringify(db, null, 2))
}

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/forums', (req, res) => {
  const db = loadDb()
  const forums = [...db.forums].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  res.json(forums)
})

app.get('/api/forums/:category', (req, res) => {
  const db = loadDb()
  const forum = db.forums.find(f => f.category === req.params.category)
  if (!forum) return res.status(404).json({ error: 'Category not found' })
  res.json(forum)
})

app.get('/api/forums/:category/posts', (req, res) => {
  const db = loadDb()
  const forum = db.forums.find(f => f.category === req.params.category)
  if (!forum) return res.status(404).json({ error: 'Category not found' })

  const posts = db.posts
    .filter(p => p.subforum_id === forum.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  res.json(posts)
})

app.post('/api/forums/:category/posts', (req, res) => {
  const db = loadDb()
  const forum = db.forums.find(f => f.category === req.params.category)
  if (!forum) return res.status(404).json({ error: 'Category not found' })

  const { comment, image_url, username } = req.body
  const post = {
    id: db.nextPostId++,
    subforum_id: forum.id,
    comment,
    image_url: image_url || null,
    username: username || 'Anonymous',
    upvotes: 0,
    created_at: new Date().toISOString()
  }
  db.posts.push(post)
  saveDb(db)
  res.status(201).json(post)
})

app.patch('/api/posts/:id', (req, res) => {
  const db = loadDb()
  const postId = parseInt(req.params.id)
  const postIndex = db.posts.findIndex(p => p.id === postId)
  if (postIndex === -1) return res.status(404).json({ error: 'Post not found' })

  const { comment, image_url, upvotes } = req.body
  if (comment !== undefined) db.posts[postIndex].comment = comment
  if (image_url !== undefined) db.posts[postIndex].image_url = image_url
  if (upvotes !== undefined) db.posts[postIndex].upvotes = upvotes

  saveDb(db)
  res.json(db.posts[postIndex])
})

app.delete('/api/posts/:id', (req, res) => {
  const db = loadDb()
  const postId = parseInt(req.params.id)
  const postIndex = db.posts.findIndex(p => p.id === postId)
  if (postIndex === -1) return res.status(404).json({ error: 'Post not found' })

  db.posts.splice(postIndex, 1)
  saveDb(db)
  res.json({ success: true })
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`HobbyHub API running on http://localhost:${PORT}`)
})
