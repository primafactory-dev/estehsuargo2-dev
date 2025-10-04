import { defineStore } from 'pinia';
export const useUiStore = defineStore('ui', {
// State untuk menyimpan kondisi UI
state: () => ({
isSidebarOpen: false, // Secara default, sidebar tertutup di mobile
}),
// Actions untuk mengubah state
actions: {
toggleSidebar() {
this.isSidebarOpen = !this.isSidebarOpen;
},
closeSidebar() {
this.isSidebarOpen = false;
},
},
});