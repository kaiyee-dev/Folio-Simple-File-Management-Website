import { createApp } from './app.js'

const port = Number(process.env.PORT) || 3000
const { app } = createApp({ dbPath: process.env.DB_PATH || undefined })
app.listen(port, '0.0.0.0', () => console.log(`Folio is listening on http://localhost:${port}`))
