const express = require('express')
const cors = require('cors')
const fs = require('fs')
const path = require('path')

const app = express()
const PORT = Number(process.env.PORT) || 4000
const booksFile = path.join(__dirname, 'data', 'books.json')

if (!fs.existsSync(booksFile)) {
  console.error(`Missing books data file:\n  ${booksFile}`)
  process.exit(1)
}

app.use(cors())
app.use(express.json())

function readBooks() {
  const raw = fs.readFileSync(booksFile, 'utf8')
  return JSON.parse(raw)
}

app.get('/api/books', (_req, res) => {
  try {
    res.json(readBooks())
  } catch {
    res.status(500).json({ error: 'Could not read books data' })
  }
})

app.get('/api/books/:id', (req, res) => {
  try {
    const books = readBooks()
    const book = books.find((b) => b.id === req.params.id)
    if (!book) {
      res.status(404).json({ error: 'Book not found' })
      return
    }
    res.json(book)
  } catch {
    res.status(500).json({ error: 'Could not read books data' })
  }
})

const server = app.listen(PORT, () => {
  console.log(`Books API at http://localhost:${PORT}`)
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `\nPort ${PORT} is already in use.\n\n` +
        'Fix one of:\n' +
        `  • Stop the other program using port ${PORT}, then run npm start again.\n` +
        '  • Use another port (PowerShell): $env:PORT=4001; npm start\n' +
        '  • Use another port (cmd.exe): set PORT=4001&& npm start\n' +
        '  • Match the frontend: in cicdcheck/.env.development set BOOKS_API_PORT=4001\n\n' +
        'Find the process (PowerShell): Get-NetTCPConnection -LocalPort ' +
        `${PORT} | Select-Object OwningProcess\n`
    )
    process.exit(1)
    return
  }
  console.error(err)
  process.exit(1)
})
