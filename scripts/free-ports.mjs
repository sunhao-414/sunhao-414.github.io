import { execSync } from 'child_process'

const ports = [3001, 5173, 4173]

for (const port of ports) {
  try {
    const out = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' })
    const pids = new Set()
    for (const line of out.split('\n')) {
      if (!line.includes('LISTENING')) continue
      const pid = line.trim().split(/\s+/).at(-1)
      if (pid && /^\d+$/.test(pid)) pids.add(pid)
    }
    for (const pid of pids) {
      try {
        execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' })
        console.log(`已释放端口 ${port} (PID ${pid})`)
      } catch {
        /* 进程可能已退出 */
      }
    }
  } catch {
    /* 端口未被占用 */
  }
}
