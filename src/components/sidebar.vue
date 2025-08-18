<template>
  <!-- The root element no longer needs an ID if not used elsewhere -->
  <div class="app-body">
    <!-- 
      - The 'collapsed' class is now dynamically bound using :class.
      - Vue will automatically add or remove the class when 'isSidebarOpen' changes.
    -->
    <aside id="app-sidebar" class="sidebar" :class="{ 'collapsed': !isSidebarOpen }">
      
      <div class="logo-box">
        <!-- The 'collapsed' class is also bound here -->
        <img src="/logo.png" alt="Company Logo" class="logo" :class="{ 'collapsed': !isSidebarOpen }" />
      </div>
      <div class="FSA">
        <h3 class=" text-lg" v-if="isSidebarOpen">Fintech Center of FSA</h3>
        <h4 class=" text-lg collapsed" v-else>FTC</h4>
      </div>
      <nav>
        <!-- 
          - We use v-for to declaratively render the list from our data.
          - Vue will create an <li> for each item in the 'sidebarItemsData' array.
          - :key is essential for Vue to track each item efficiently.
        -->
        <ul>
          <li v-for="item in sidebarItemsData" :key="item.id">
            <!-- 
              - v-if conditionally renders the arrow only for the selected item.
            -->
            <div 
              v-if="item.id === currentSelectedItemId" 
              class="arrow-indicator" 
              aria-hidden="true"
            ></div>

            <!--
              - @click replaces the old addEventListener.
              - :class dynamically applies the 'selected' class.
              - :aria-label provides accessible text for the button.
            -->
            <button
              class="nav-item-button"
              :class="{ 'selected': item.id === currentSelectedItemId }"
              :aria-label="item.label"
              role="button"
              @click="handleSelectItem(item.id)"
            >
              <!-- v-html is used to render the SVG string. It's safe here as we control the SVG source. -->
              <span class="icon-svg" v-html="item.icon"></span>
              <span>{{ item.label }}</span>
            </button>
          </li>
        </ul>
      </nav>

      <!--
        - @click toggles the sidebar's state.
        - The button's content (icon and text) is now rendered conditionally with v-if/v-else.
        - ARIA attributes are dynamically bound to reflect the current state.
      -->
      <button 
        class="sidebar-internal-toggle-button"
        :aria-expanded="isSidebarOpen"
        :aria-label="isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'"
        @click="toggleSidebar"
      >
        <template v-if="isSidebarOpen">
          <span class="icon-svg" v-html="collapseIcon"></span>
          <span class="button-text">Collapse</span>
        </template>
        <template v-else>
          <span class="icon-svg" v-html="expandIcon"></span>
          <span class="button-text">Expand</span>
        </template>
      </button>

    </aside>
  </div>
</template>

<script setup>
  import { ref } from 'vue';
  import { useRouter } from 'vue-router';

  

  // --- STATE ---
  const router = useRouter();
  const emit = defineEmits(['toggled']);
  const isSidebarOpen = ref(true); // Sidebar is open by default
  const currentSelectedItemId = ref(window.location.pathname.split('/')[1]); // Default selected item ID
  if(currentSelectedItemId.value === '') {
    currentSelectedItemId.value = 'data'; // Default to 'data' if no path is set
  }
  // --- DATA ---
  // Store static data like this. It doesn't need to be reactive itself.
  const sidebarItemsData = [
    { id: 'data', label: 'Data', icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke-width="3.8" stroke="currentColor" class="icon-svg" viewBox="0 0 64 64"><path d="M56 16v32c0 4.42-10.75 8-24 8S8 52.42 8 48V16c0-4.42 10.75-8 24-8s24 3.58 24 8z"></path><path d="M56 16c0 4.42-10.75 8-24 8S8 20.42 8 16"></path><path d="M56 32c0 4.42-10.75 8-24 8S8 36.42 8 32"></path></svg>` },
    { id: 'training', label: 'Training', icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 22V11" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M19 7V2" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M12 22V17" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M12 13V2" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M5 22V11"  stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M5 7V2" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M3 11H7" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M17 11H21" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M10 13H14" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path></svg>` },
    { id: 'chat', label: 'Chat', icon:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" class="icon-svg" xmlns="http://www.w3.org/2000/svg"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.5997 2.37562 15.1116 3.04346 16.4525C3.22094 16.8088 3.28001 17.2161 3.17712 17.6006L2.58151 19.8267C2.32295 20.793 3.20701 21.677 4.17335 21.4185L6.39939 20.8229C6.78393 20.72 7.19121 20.7791 7.54753 20.9565C8.88837 21.6244 10.4003 22 12 22Z" stroke-width="1.5"stroke-linecap="round" stroke-linejoin="round"></path></svg>`},
  ];

  const collapseIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M18.75 19.5l-7.5-7.5 7.5-7.5m-6 15L5.25 12l7.5-7.5" /></svg>`;
  const expandIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M5.25 4.5l7.5 7.5-7.5 7.5m6-15l7.5 7.5-7.5 7.5" /></svg>`;


  // --- METHODS ---

  function handleSelectItem(itemId) {
    if (itemId === currentSelectedItemId.value) {
      // If the item is already selected, do nothing
      return;
    }
    currentSelectedItemId.value = itemId;
    if(itemId=== 'data') {
      router.push('/');
      return;
    }
    router.push('/'+itemId); // Navigate to the selected item's route
  }

  function toggleSidebar() {
    isSidebarOpen.value = !isSidebarOpen.value;
    // Emit the 'toggled' event and pass the new state as the payload
    emit('toggled', isSidebarOpen.value);
  }
</script>
<style>
    .logo-box{
        margin: 20px;
        align-self: center;
    }
    .logo{
        width: 90px;
        height: 90px;
    }
    .logo.collapsed{
        width: 55px;
        height: 55px;
    }
    .app-body {
      display: flex;
      position: fixed;
      height: 100vh;
    }
    .sidebar {
      width: 230px;
      background-color: #166534; /* Dark Green (approx green-800) */
      color: white;
      display: flex;
      flex-direction: column;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); /* shadow-lg */
      height: 100%; /* Takes full height of .app-body */
      box-sizing: border-box;
      flex-shrink: 0; /* Prevent sidebar from shrinking unintendedly */
      transition: width 0.3s ease-in-out, padding 0.3s ease-in-out;
      overflow: hidden; 
      position: relative; /* For positioning elements */
    }
    .sidebar.collapsed {
      width: 72px !important; /* Width for collapsed state (icon + padding) */
      /* padding-left and padding-right are not needed here as children will manage their own */
    }
    
    /* Styles for the toggle button INSIDE the sidebar */
    .sidebar-internal-toggle-button {
      background-color: transparent;
      border: none;
      color: #A7F3D0; /* Light green for icon/text */
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: flex-start; /* Default for open state with text */
      gap: 0.75rem;
      padding: 0.875rem 1rem; /* A bit more top/bottom padding */
      width: 100%;
      box-sizing: border-box;
      border-bottom: 1px solid #15803D; /* Separator from nav items, darker green */
      transition: background-color 0.15s ease-in-out, color 0.15s ease-in-out;
      white-space: nowrap;
      flex-shrink: 0; /* Prevent this button from shrinking */
    }

    .sidebar-internal-toggle-button:hover {
      background-color: #15803D; /* Medium Green */
      color: white;
    }
    .sidebar-internal-toggle-button:hover .icon-svg {
      color: white; /* Ensure icon also changes color on hover */
    }

    .sidebar-internal-toggle-button .icon-svg {
      width: 1.5rem;
      height: 1.5rem;
      flex-shrink: 0;
      /* color is inherited or set by .sidebar-internal-toggle-button's color property */
    }

    .sidebar-internal-toggle-button span {
      font-size: 0.95rem;
    }

    .sidebar.collapsed .sidebar-internal-toggle-button {
      justify-content: center; /* Center icon when collapsed */
      padding: 0.875rem 0.5rem; /* Match collapsed nav item padding concept */
    }

    .sidebar.collapsed .sidebar-internal-toggle-button span:not(.icon-svg) {
      display: none; /* Hide text when collapsed */
    }
    
    .sidebar nav {
      flex-grow: 1;
      padding: 0.5rem 1rem; /* Reduced top padding as toggle button has its own */
      overflow-y: auto;
      overflow-x: hidden; /* Prevent horizontal scroll in nav */
    }
    
    .sidebar ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .sidebar li {
      position: relative;
      margin: 0.25rem 0; /* my-1 */
    }

    .sidebar button.nav-item-button { /* Specific class for nav items */
      width: 100%;
      display: flex;
      align-items: center;
      gap: 0.75rem; /* space-x-3 */
      padding: 0.75rem; /* p-3 */
      border-radius: 0.5rem; /* rounded-lg */
      text-align: left;
      background-color: transparent;
      border: none;
      cursor: pointer;
      color: #A7F3D0; /* Light Green (approx green-200) */
      font-size: 0.95rem;
      transition: background-color 0.15s ease-in-out, color 0.15s ease-in-out, padding 0.15s ease-in-out;
      white-space: nowrap; /* Prevent text wrapping */
    }
    
    .sidebar.collapsed .nav-item-button {
        justify-content: center; /* Center icon */
        padding: 0.75rem 0.5rem; /* Adjusted padding for collapsed state icons */
    }

    .sidebar.collapsed .nav-item-button span:not(.icon-svg) {
        display: none; /* Hide text when sidebar is collapsed */
    }

    .sidebar button.nav-item-button:hover {
      background-color: #15803D; /* Medium Green (approx green-700) */
      color: white;
    }
    
    .sidebar button.nav-item-button:hover .icon-svg {
        color: white; /* Ensure icon inherits hover color correctly */
    }
    
    .sidebar button.nav-item-button:focus, .sidebar-internal-toggle-button:focus {
      outline: none; /* Removed green focus outline */
    }

    .sidebar button.nav-item-button.selected {
      background-color: #F3F4F6; /* bg-slate-100 (remains for contrast) */
      color: #166534; /* Dark Green (text-green-800) */
      font-weight: 600; /* font-semibold */
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); /* shadow-md */
    }
    
    .sidebar .icon-svg { /* General icon styling */
      width: 1.5rem; /* w-6 */
      height: 1.5rem; /* h-6 */
      flex-shrink: 0;
    }
     /* Default color for icons in nav items */
    .sidebar button.nav-item-button .icon-svg {
      color: #A7F3D0; /* Light Green (approx green-200) */
    }
     /* Color for selected nav item icons */
    .sidebar button.nav-item-button.selected .icon-svg {
       color: #166534; /* Dark Green */
    }

    .sidebar .arrow-indicator {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      right: -8px; 
      width: 0;
      height: 0;
      border-top: 10px solid transparent;
      border-bottom: 10px solid transparent;
      border-left: 10px solid #F3F4F6; /* bg-slate-100 (remains to match content bg) */
      transition: opacity 0.15s ease-in-out, visibility 0.15s ease-in-out;
    }

    .sidebar.collapsed .arrow-indicator {
        opacity: 0;
        visibility: hidden;
    }
    .FSA{
        text-align: center;
        margin: -15px 10px 15px;
        color: #c3973f;/* Gold color */
        font-family: Times New Roman, TimesNewRomanPSMT, Times New Roman Bold, TimesNewRomanPS-BoldMT, Times New Roman Italic;
    }
</style>