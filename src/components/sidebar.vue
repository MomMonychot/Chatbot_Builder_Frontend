<template>
    <div class="app-body">
        <aside id="app-sidebar" class="sidebar">
            <div class="logo-box">
                <img src="../../public/logo.png" alt="" class="logo" id="logo" />
            </div>
            <button id="sidebar-toggle-btn" class="sidebar-internal-toggle-button" aria-controls="app-sidebar">
                <!-- SVG icon and text span will be injected by JavaScript -->
            </button>
            <nav>
                <ul id="sidebar-list">
                <!-- Sidebar items will be injected here by JavaScript -->
                </ul>
            </nav>
        </aside>
    </div>
</template>
<script>
import { onMounted } from 'vue'

export default {
    setup() {
        
        const dataIconSVG = `<svg  xmlns="http://www.w3.org/2000/svg" fill="none" stroke-width="3.8" stroke="currentColor" class="icon-svg" viewBox="0 0 64 64"><g id="SVGRepo_iconCarrier" stroke-linecap="round" stroke-linejoin="round"><path d="M56 16v32c0 4.42-10.75 8-24 8S8 52.42 8 48V16c0-4.42 10.75-8 24-8s24 3.58 24 8z"></path><path d="M56 16c0 4.42-10.75 8-24 8S8 20.42 8 16"></path><path d="M56 32c0 4.42-10.75 8-24 8S8 36.42 8 32"></path></g></svg>`;
        const trainingIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" class="icon-svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M19 22V11" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M19 7V2" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M12 22V17" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M12 13V2" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M5 22V11"  stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M5 7V2" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M3 11H7" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M17 11H21" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M10 13H14" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>`
        const chatIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>`;
        
        const chevronDoubleLeftSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M18.75 19.5l-7.5-7.5 7.5-7.5m-6 15L5.25 12l7.5-7.5" /></svg>`;
        const chevronDoubleRightSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M5.25 4.5l7.5 7.5-7.5 7.5m6-15l7.5 7.5-7.5 7.5" /></svg>`;

        const sidebarItemsData = [
            { id: 'data', label: 'Data', icon: dataIconSVG },
            { id: 'training', label: 'Training', icon: trainingIconSVG },
            { id: 'chat', label: 'Chat', icon: chatIconSVG },
        ];
        let currentSelectedItemId = sidebarItemsData[0].id; // Default to 'Search'
        let isSidebarOpen = true; // Sidebar is open by default

        onMounted(() => {
            const sidebarListElement = document.getElementById('sidebar-list');
            const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn'); // Now in the sidebar footer
            const appSidebar = document.getElementById('app-sidebar');
            const logo = document.getElementById('logo');

            function renderSidebarItems() {
                if (!sidebarListElement) return;
                sidebarListElement.innerHTML = ''; // Clear existing items

                sidebarItemsData.forEach(item => {
                    const listItem = document.createElement('li');
                    
                    const button = document.createElement('button');
                    button.classList.add('nav-item-button'); // Add class for specific styling
                    button.innerHTML = `${item.icon}<span>${item.label}</span>`;
                    button.setAttribute('aria-label', item.label);
                    button.setAttribute('role', 'button');
                    button.setAttribute('data-id', item.id);

                    if (item.id === currentSelectedItemId) {
                    button.classList.add('selected');
                    const arrow = document.createElement('div');
                    arrow.classList.add('arrow-indicator');
                    arrow.setAttribute('aria-hidden', 'true');
                    listItem.appendChild(arrow);
                    }

                    button.addEventListener('click', () => {
                    handleSelectItem(item.id);
                    });

                    listItem.appendChild(button);
                    sidebarListElement.appendChild(listItem);
                });
            }
            function handleSelectItem(itemId) {
                currentSelectedItemId = itemId;
                renderSidebarItems(); // Re-render to update selection and arrow
            }
            function renderSidebarToggleButton() {
                if (!sidebarToggleBtn) return;

                if (isSidebarOpen) {
                    sidebarToggleBtn.innerHTML = `
                        ${chevronDoubleLeftSVG}
                        <span class="button-text">Collapse</span>
                    `;
                    sidebarToggleBtn.setAttribute('aria-label', 'Collapse sidebar');
                } else {
                    sidebarToggleBtn.innerHTML = `
                        ${chevronDoubleRightSVG}
                        <span class="button-text">Expand</span> 
                    `; // Text will be hidden by CSS when collapsed
                    sidebarToggleBtn.setAttribute('aria-label', 'Expand sidebar');
                }
                sidebarToggleBtn.setAttribute('aria-expanded', isSidebarOpen.toString());
            }
            function toggleSidebar() {
                isSidebarOpen = !isSidebarOpen;
                if (appSidebar) {
                    appSidebar.classList.toggle('collapsed', !isSidebarOpen);
                    logo.classList.toggle('collapsed', !isSidebarOpen);
                }
                renderSidebarToggleButton(); // Update button icon, text, and ARIA attributes
            }
            // Set initial state for sidebar 
            appSidebar.classList.toggle('collapsed', !isSidebarOpen);
            // Render and set up the new sidebar toggle button
            renderSidebarToggleButton();
            sidebarToggleBtn.addEventListener('click', toggleSidebar);
            renderSidebarItems();
        });
    }
}
</script>
<style>
    .app-body {
      display: flex;
    }
    .sidebar {
      width: 280px;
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
    .logo-box{
        margin: 20px;
        align-self: center;
    }
    .logo{
        width: 90px;
        height: 90px;
    }
    .logo.collapsed{
        width: 60px;
        height: 60px;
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

    .sidebar.collapsed .sidebar-internal-toggle-button span {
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

    .sidebar.collapsed .nav-item-button span {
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
</style>