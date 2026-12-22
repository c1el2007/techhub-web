import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const rootDir = resolve(import.meta.dirname, '..')
const backendEnv = resolve(rootDir, 'backend', '.env')

if (!existsSync(backendEnv)) {
  console.warn(
    '[TECHHUB] Lưu ý: Chưa tìm thấy backend/.env. Hãy sao chép từ backend/.env.example và điền thông tin MySQL trước khi dùng API thật.',
  )
}

const isWin = process.platform === 'win32'
const npmBin = isWin ? 'npm.cmd' : 'npm'

const services = [
  { name: 'API', color: '\x1b[36m', args: ['--prefix', 'backend', 'run', 'dev'] },
  { name: 'WEB', color: '\x1b[32m', args: ['--prefix', 'frontend', 'run', 'dev'] },
]

const reset = '\x1b[0m'
const children = []

function pipeOutput(stream, prefix, target) {
  let buffer = ''
  stream.on('data', (chunk) => {
    buffer += chunk.toString()
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      if (line.length > 0) target.write(`${prefix} ${line}\n`)
    }
  })
  stream.on('end', () => {
    if (buffer.length > 0) target.write(`${prefix} ${buffer}\n`)
  })
}

function shutdown(code = 0) {
  for (const child of children) {
    if (!child.killed) child.kill('SIGTERM')
  }
  process.exit(code)
}

for (const svc of services) {
  const child = spawn(npmBin, svc.args, {
    cwd: rootDir,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: isWin,
  })
  const tag = `${svc.color}[${svc.name}]${reset}`
  pipeOutput(child.stdout, tag, process.stdout)
  pipeOutput(child.stderr, tag, process.stderr)
  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`${tag} dừng với mã lỗi ${code}`)
    }
  })
  children.push(child)
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))
