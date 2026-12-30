import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useSidebarStore = defineStore('sidebar', () => {
  const isOpen = ref(window.innerWidth >= 1024)

  function toggle() { isOpen.value = !isOpen.value }
  function open() { isOpen.value = true }
  function close() { isOpen.value = false }
  function setOpen(val) { isOpen.value = val }

  return { isOpen, toggle, open, close, setOpen }
})
