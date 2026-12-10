export function sum (array: number[]): number {
  return array.reduce((a, b) => a + b, 0)
}

export function sumB (array: bigint[]): bigint {
  return array.reduce((a, b) => a + b, 0n)
}

export function randomArrayItem<T> (array: T[]): T {
  return array[Math.floor(Math.random() * array.length)]
}

export function randomArrayItemZipf<T> (array: T[]): T {
  const MAXRAND = Math.log(array.length + 1)
  const w = Math.min(Math.floor(Math.exp(Math.random() * MAXRAND)), array.length)
  return array[w - 1]
}

export function shuffle<T> (a: T[], start = 0, end = a.length): void {
  for (let i = end - 1 - start; i !== start; --i) {
    const j: number = Math.floor(Math.random() * (i + 1))
    const x: T = a[start + i]
    a[start + i] = a[start + j]
    a[start + j] = x
  }
}

export function* reversed<T> (arr: ArrayLike<T>): IterableIterator<T> {
  for (let i = arr.length - 1; i >= 0; i--) {
    yield arr[i]
  }
}

export function ordered<T> (arr: ArrayLike<T>, reverse = false): ArrayLike<T> | IterableIterator<T> {
  return reverse ? reversed(arr) : arr
}
