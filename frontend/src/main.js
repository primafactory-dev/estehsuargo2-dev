import './assets/styles/main.css';

import { createApp } from 'vue';
import { createPinia } from 'pinia'; // Impor pinia
import App from './App.vue';
import router from './router'; // Impor router

const app = createApp(App);

app.use(createPinia()); // Gunakan Pinia
app.use(router); // Gunakan Router

app.mount('#app');

window.addEventListener('storage', (event) => {
    // Cek apakah perubahan terjadi pada 'token' atau 'user' di localStorage
    if (event.key === 'token' || event.key === 'user') {
        // Jika nilai baru kosong (artinya terjadi logout di tab lain)
        if (!event.newValue) {
            alert('Anda telah logout dari sesi lain. Halaman akan dimuat ulang.');
            window.location.reload();
        } 
        // Jika nilai berubah (artinya login sebagai user lain di tab lain)
        else if (event.oldValue !== event.newValue) {
            alert('Sesi Anda telah berubah dari tab lain. Halaman akan dimuat ulang.');
            window.location.reload();
        }
    }
});