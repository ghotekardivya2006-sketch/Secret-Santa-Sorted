import { copyFile, mkdir, readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const frontendRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const distDirectory = resolve(frontendRoot, 'dist')
const indexHtml = resolve(distDirectory, 'index.html')

const routes = [
  'about',
  'how-it-works',
  'login',
  'register',
  'gift-finder',
  'wishlist',
  'dashboard',
  'create-group',
  'join-group',
  'groups',
  'my-groups',
  'budget',
  'budget-planner',
  'assignments',
  'assignment',
  'profile',
]

await readFile(indexHtml, 'utf8')

await Promise.all(
  routes.map(async (route) => {
    const routeDirectory = resolve(distDirectory, route)
    await mkdir(routeDirectory, { recursive: true })
    await copyFile(indexHtml, resolve(routeDirectory, 'index.html'))
  }),
)
