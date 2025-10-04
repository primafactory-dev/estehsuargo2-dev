import { onMounted, onUnmounted } from 'vue';

export function useClickOutside(el_ref, callback) {
  if (!el_ref) return;

  const listener = (e) => {
    // Jika target klik bukan elemen itu sendiri atau bukan turunan dari elemen itu
    if (e.target !== el_ref.value && !e.composedPath().includes(el_ref.value)) {
      callback();
    }
  };

  onMounted(() => {
    window.addEventListener('click', listener);
  });

  onUnmounted(() => {
    window.removeEventListener('click', listener);
  });
}