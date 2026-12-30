export function findInvalidFile(files, maxSizeByExtension) {
  const extensions = Object.keys(maxSizeByExtension)
  for (const file of files) {
    const name = file.name.toLowerCase()
    const extension = extensions.find((suffix) => name.endsWith(suffix))
    if (!extension || !file.size || file.size > maxSizeByExtension[extension]) return file
  }
  return null
}
