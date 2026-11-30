<template>
  <div 
    class="bg-gradient-to-br from-emerald-50/40 via-slate-50 to-teal-50/30 text-slate-800 flex flex-col font-sans antialiased"
    :class="showLayout ? 'h-screen overflow-hidden' : 'min-h-screen'"
  >
    <!-- Navbar untuk halaman terautentikasi -->
    <Navbar 
      v-if="showLayout" 
      @toggle-sidebar="sidebarOpen = !sidebarOpen" 
    />

    <div class="flex-1 flex relative" :class="showLayout ? 'min-h-0 overflow-hidden' : ''">
      <!-- Backdrop mobile untuk sidebar -->
      <transition
        enter-active-class="transition-opacity duration-200"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-150"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div 
          v-if="showLayout && sidebarOpen" 
          @click="sidebarOpen = false"
          class="fixed inset-0 bg-slate-900/20 backdrop-blur-xs z-30 lg:hidden"
        ></div>
      </transition>

      <!-- Sidebar Cerah -->
      <Sidebar 
        v-if="showLayout" 
        :is-open="sidebarOpen" 
        @close="sidebarOpen = false" 
      />

      <!-- Main Content Area -->
      <main 
        class="flex-1 min-w-0"
        :class="showLayout ? 'p-4 sm:p-6 lg:p-8 overflow-y-auto' : ''"
      >
        <router-view v-slot="{ Component }">
          <transition
            mode="out-in"
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0 translate-y-2"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 -translate-y-1"
          >
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from './stores/auth';
import Navbar from './components/Navbar.vue';
import Sidebar from './components/Sidebar.vue';

const route = useRoute();
const authStore = useAuthStore();
const sidebarOpen = ref(false);

const showLayout = computed(() => {
  return authStore.isAuthenticated && !route.meta?.public;
});
</script>
