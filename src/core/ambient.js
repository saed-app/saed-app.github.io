import { getContext } from './notifier.js'

// أصوات الخلفية: مولّدة بالكود من ضوضاء هادئة، فلا موسيقى ولا ملفات ولا حقوق لأحد.
// كل صوت مقطع قصير يُصنع عند أول تشغيل ثم يتكرر دون فاصل مسموع.
const SECONDS = 12
const FADE = 1.5

export const AMBIENT_OPTIONS = [
  { value: null, label: 'بلا صوت' },
  { value: 'rain', label: 'مطر' },
  { value: 'sea', label: 'بحر' },
  { value: 'stream', label: 'جدول ماء' },
  { value: 'wind', label: 'ريح' },
  { value: 'fire', label: 'نار حطب' },
  { value: 'fan', label: 'مروحة' },
]

// مرشّح بسيط يقص الحاد من الصوت: كلما صغر amount صار أنعم
const smoother = (amount) => {
  let last = 0
  return (value) => (last += amount * (value - last))
}
const noise = () => Math.random() * 2 - 1
const swell = (time, period, shift = 0) => 0.5 + 0.5 * Math.sin((2 * Math.PI * time) / period + shift)

// يضيف نقرات أو قطرات متفرقة فوق الصوت الأساسي
function sprinkle(data, rate, perSecond, make) {
  const count = Math.floor((data.length / rate) * perSecond)
  for (let index = 0; index < count; index += 1) {
    const start = Math.floor(Math.random() * data.length)
    const sound = make()
    const length = Math.floor(sound.length * rate)
    for (let step = 0; step < length; step += 1) data[(start + step) % data.length] += sound.at(step / rate, step / length)
  }
}

const drop = (low, high, loud) => () => {
  const pitch = low + Math.random() * (high - low)
  const volume = loud * Math.random()
  return { length: 0.02 + Math.random() * 0.04, at: (time, part) => Math.sin(2 * Math.PI * pitch * time * (1 + part * 0.4)) * volume * (1 - part) ** 2 }
}
const crackle = () => {
  const volume = 0.5 * Math.random() ** 3
  return { length: 0.004 + Math.random() * 0.012, at: (_, part) => noise() * volume * (1 - part) ** 3 }
}

const MAKERS = {
  rain(data, rate) {
    const soft = smoother(0.35)
    const deep = smoother(0.02)
    for (let i = 0; i < data.length; i += 1) {
      const value = noise()
      data[i] = (soft(value) - deep(value)) * 0.3
    }
    sprinkle(data, rate, 60, drop(1800, 5200, 0.09))
  },
  sea(data, rate) {
    const deep = smoother(0.025)
    const foam = smoother(0.3)
    for (let i = 0; i < data.length; i += 1) {
      const wave = swell(i / rate, SECONDS / 2) ** 2
      const value = noise()
      data[i] = deep(value) * (0.7 + 1.5 * wave) + foam(value) * 0.16 * wave ** 2
    }
  },
  stream(data, rate) {
    const soft = smoother(0.16)
    const deep = smoother(0.03)
    for (let i = 0; i < data.length; i += 1) {
      const value = noise()
      data[i] = (soft(value) - deep(value)) * 0.36
    }
    sprinkle(data, rate, 45, drop(420, 1500, 0.12))
  },
  wind(data, rate) {
    const first = smoother(0.05)
    const second = smoother(0.05)
    for (let i = 0; i < data.length; i += 1) {
      const gust = 0.35 + 0.65 * swell(i / rate, SECONDS / 2) * swell(i / rate, SECONDS / 3, 1)
      data[i] = second(first(noise())) * 3.2 * gust
    }
  },
  fire(data, rate) {
    const deep = smoother(0.012)
    for (let i = 0; i < data.length; i += 1) data[i] = deep(noise()) * 2.2 * (0.75 + 0.25 * swell(i / rate, SECONDS / 5))
    sprinkle(data, rate, 14, crackle)
  },
  fan(data, rate) {
    const deep = smoother(0.04)
    for (let i = 0; i < data.length; i += 1) data[i] = deep(noise()) * 1.3 + Math.sin((2 * Math.PI * 100 * i) / rate) * 0.012
  },
}

const loops = new Map()

function makeLoop(audio, name) {
  if (loops.has(name)) return loops.get(name)
  const rate = audio.sampleRate
  const length = SECONDS * rate
  const fade = Math.floor(FADE * rate)
  const buffer = audio.createBuffer(2, length, rate)
  for (let channel = 0; channel < 2; channel += 1) {
    const long = new Float32Array(length + fade)
    MAKERS[name](long, rate)
    const out = buffer.getChannelData(channel)
    out.set(long.subarray(0, length))
    // نهاية المقطع تذوب في بدايته، فلا يُسمع موضع التكرار
    for (let i = 0; i < fade; i += 1) {
      const part = i / fade
      out[i] = long[i] * Math.sqrt(part) + long[length + i] * Math.sqrt(1 - part)
    }
  }
  loops.set(name, buffer)
  return buffer
}

let playing = null

export const ambient = {
  play(name, volume) {
    const audio = getContext()
    if (!audio || !MAKERS[name]) return
    if (playing?.name !== name) {
      ambient.stop()
      const source = audio.createBufferSource()
      const gain = audio.createGain()
      source.buffer = makeLoop(audio, name)
      source.loop = true
      gain.gain.value = 0
      source.connect(gain).connect(audio.destination)
      source.start()
      playing = { name, source, gain }
    }
    playing.gain.gain.setTargetAtTime((volume / 100) ** 2, audio.currentTime, 0.3)
  },

  stop() {
    if (!playing) return
    const { source, gain } = playing
    playing = null
    const now = getContext().currentTime
    gain.gain.setTargetAtTime(0, now, 0.15)
    source.stop(now + 1)
  },
}
