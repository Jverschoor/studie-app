<script lang="ts">
  let { name, size = 22 }: { name: string; size?: number } = $props();
</script>
<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {#if name === 'week'}<rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M3 10h18M8 3v4M16 3v4"></path>
  {:else if name === 'vakken'}<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM13 4h5.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H13z"></path>
  {:else if name === 'deadlines'}<circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l2.5 2.5M9 2h6"></path>
  {:else if name === 'settings'}<circle cx="12" cy="12" r="3"></circle><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"></path>
  {:else if name === 'back'}<path d="M15 5l-7 7 7 7"></path>
  {:else if name === 'refresh'}<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"></path>
  {:else if name === 'check'}<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="3.2"></path>
  {/if}
</svg>
