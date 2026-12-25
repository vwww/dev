<script lang="ts">
const LINES = [
  ['preferred', 'https://d.victorz.ca/ip.json'],
  ['IPv4-only', 'https://d4.victorz.ca/ip.json'],
  ['IPv6-only', 'https://d6.victorz.ca/ip.json']
]

type IPInfo = {
  ip: string
  port: number
  proxy: IPTransform[]
  delay: number
}

type IPTransform = {
  name: string
  rule: string
  Why: string
  old: string
  new: string
}

let nonce = Date.now()

function jsonp<T> (url: string) {
  return new Promise<T>((resolve, reject) => {
    const callbackName = `jsonp0${(Math.random() + '').replace(/\D/g, '')}_${nonce++}`
    const script = document.createElement('script')
    script.async = true
    let called = false

    const overwritten = window[callbackName as any]
    ;(window[callbackName as any] as any) = function () {
      called = true
      cleanup()
      resolve.apply(null, arguments as unknown as [T])
    }

    function cleanup () {
      if (overwritten === undefined) {
        delete window[callbackName as any]
      } else {
        window[callbackName as any] = overwritten
      }
      script.remove()
    }

    script.onload = () => {
      if (!called) {
        cleanup()
        reject(new Error(`${callbackName} was not called`))
      }
    }

    script.onerror = () => {
      cleanup()
      reject(new Error(`JSONP failed for ${url}`))
    }

    script.src = `${url}?callback=${callbackName}&_=${Date.now()}`
    document.head.appendChild(script)
  })
}

async function getResult (url: string) {
  const startTime = Date.now()
  const result: IPInfo = await jsonp(url)
  result.delay = Date.now() - startTime
  console.log(result)
  return result
}
</script>

{#each LINES as [name, url]}
  <p>
    IP ({name}):
    {#await getResult(url)}
      <span class="badge text-bg-secondary">fetching</span>
    {:then data}
      <span class="badge text-bg-success">{data.delay} ms</span>
      {data.ip}
      {#if data.proxy.length}
        <span title={data.proxy.map((p) => `${p.name}: ${p.old} -> ${p.new}\n${p.rule}\n${p.Why}`).join('\n\n')}>[proxy count = {data.proxy.length}]</span>
      {/if}
    {:catch error}
      <span class="badge text-bg-danger">failed</span>
      {error.stack ?? error}
    {/await}
  </p>
{/each}
