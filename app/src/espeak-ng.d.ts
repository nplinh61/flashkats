declare module 'espeak-ng' {
  interface Instance { FS: { readFile(path: string): Uint8Array } }
  const create: (options: { arguments: string[]; print?: (s: string) => void; printErr?: (s: string) => void }) => Promise<Instance>
  export default create
}
