import { isDbEnabled } from './db.js'
import * as jsonStore from './jsonStore.js'
import * as postsRepo from './repositories/posts.js'
import * as commentsRepo from './repositories/comments.js'
import * as statsRepo from './repositories/stats.js'

const useDb = isDbEnabled()

export const storageMode = useDb ? 'mysql' : 'json'

export const posts = useDb ? postsRepo : jsonStore
export const comments = useDb ? commentsRepo : jsonStore
export const stats = useDb ? statsRepo : jsonStore
