// One source for sprite resolution and developer catalogue, including nested art groups.
const images = import.meta.glob('../assets/**/*.{webp,png,jpg,jpeg,svg,ico}', {
  eager: true,
  query: '?url',
  import: 'default',
})

export const assetCatalogue = Object.entries(images).map(([path, url]) => {
  const relativePath = path.replace('../assets/', '')
  const [group] = relativePath.split('/')
  return { path: relativePath, group, name: relativePath.split('/').at(-1), url }
}).sort((a,b) => a.path.localeCompare(b.path))

export function findAssetUrl(path) {
  for (const extension of ['webp','png','jpg','jpeg','svg','ico']) {
    const url = images['../assets/' + path + '.' + extension]
    if (url) return url
  }
  return undefined
}
