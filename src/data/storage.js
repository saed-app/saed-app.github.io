// هذا هو المكان الوحيد في التطبيق الذي يقرأ البيانات ويحفظها.
// لاحقاً عند الانتقال إلى Supabase نغيّر هذا الملف فقط.
// كل الدوال غير متزامنة (async) لأن قاعدة البيانات الخارجية ستحتاج وقتاً للرد،
// وبهذا لن تتغير طريقة استدعائها في بقية التطبيق.

const PREFIX = 'saed:'

export const storage = {
  async get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      return raw === null ? fallback : JSON.parse(raw)
    } catch {
      return fallback
    }
  },

  async set(key, value) {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  },

  async remove(key) {
    localStorage.removeItem(PREFIX + key)
  },

  // يمسح كل ما ينتهي مفتاحه بهذه النهاية، مثل بيانات وضع حُذف
  async removeEnding(ending) {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX) && key.endsWith(ending))
      .forEach((key) => localStorage.removeItem(key))
  },

  // يُبلّغ عندما تتغير البيانات من نافذة أخرى مفتوحة للتطبيق نفسه
  onExternalChange(listener) {
    window.addEventListener('storage', (event) => {
      if (event.key?.startsWith(PREFIX)) listener(event.key.slice(PREFIX.length))
    })
  },

  // يمسح كل بيانات التطبيق ولا يمس بيانات غيره
  async clear() {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => localStorage.removeItem(key))
  },
}
