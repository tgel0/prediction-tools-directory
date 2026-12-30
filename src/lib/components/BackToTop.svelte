<script lang="ts">
  function scrollToTop() {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }
</script>

<div class="back-to-top-bar">
  <button type="button" on:click={scrollToTop} class="btt-btn">
    ↑ Back to top
  </button>
</div>

<style>
  .back-to-top-bar {
    display: flex;
    justify-content: flex-end;
    margin-top: 32px;
    padding-top: 16px;
    border-top: 1px solid var(--line);
  }
  .btt-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: 999px;
    border: 1px solid var(--line-strong);
    background: var(--card);
    font-family: var(--mono);
    font-size: 12px;
    color: var(--fg-2);
    cursor: pointer;
    transition: border-color 0.15s, color 0.15s;
  }
  .btt-btn:hover {
    border-color: var(--fg);
    color: var(--fg);
  }
</style>
