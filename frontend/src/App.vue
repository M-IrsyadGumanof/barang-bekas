<template>
  <div 
    class="bg-transparent text-slate-900 flex flex-col font-sans antialiased relative"
    :class="showLayout ? 'h-screen overflow-hidden' : 'min-h-screen'"
  >
    <!-- Ambient Backdrop untuk efek Glassmorphism yang nyata -->
    <div class="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      <div class="absolute -top-20 -left-20 w-[28rem] h-[28rem] rounded-full bg-emerald-300/35 blur-3xl"></div>
      <div class="absolute top-1/4 -right-24 w-[26rem] h-[26rem] rounded-full bg-teal-300/30 blur-3xl"></div>
      <div class="absolute -bottom-24 left-1/3 w-[30rem] h-[30rem] rounded-full bg-emerald-200/45 blur-3xl"></div>
      <div class="absolute bottom-10 right-1/4 w-72 h-72 rounded-full bg-amber-100/45 blur-3xl"></div>
    </div>
    <!-- Navbar untuk halaman terautentikasi -->
    <Navbar 
      v-if="showLayout" 
      @toggle-sidebar="sidebarOpen = !sidebarOpen" 
    />

    <div class="flex-1 flex relative z-10" :class="showLayout ? 'min-h-0 overflow-hidden' : ''">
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
          class="fixed inset-0 bg-emerald-950/25 backdrop-blur-sm z-30 lg:hidden"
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
    <ToastContainer />
    <ConfirmDialog />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from './stores/auth';
import Navbar from './components/Navbar.vue';
import Sidebar from './components/Sidebar.vue';
import ToastContainer from './components/ToastContainer.vue';
import ConfirmDialog from './components/ConfirmDialog.vue';

const route = useRoute();
const authStore = useAuthStore();
const sidebarOpen = ref(false);

const showLayout = computed(() => {
  return authStore.isAuthenticated && !route.meta?.public;
});
</script>
