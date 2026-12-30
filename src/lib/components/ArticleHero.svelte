<script lang="ts">
  import ArticleCover from "$lib/components/ArticleCover.svelte";
  import ArticleCard from "$lib/components/ArticleCard.svelte";
  import { articleByHref, relatedArticles } from "$lib/data/articles";

  /** Path of the article this cover belongs to, e.g. "/compare/polymarket-vs-kalshi". */
  export let href: string;
  /** Which part to render: the cover (top of the article) or the related row (end). */
  export let part: "cover" | "related" = "cover";

  $: article = articleByHref(href);
  $: related = relatedArticles(href, 3);
  $: sectionHref = article?.section === "research" ? "/research" : "/compare";
  $: sectionLabel = article?.section === "research" ? "Research" : "Compare";
</script>

{#if article && part === "cover"}
  <figure class="article-hero">
    <ArticleCover cover={article.cover} size="hero" />
    <figcaption>
      <span>{article.kicker}</span>
      <a href={sectionHref}>All {sectionLabel} articles →</a>
    </figcaption>
  </figure>
{/if}

{#if related.length > 0 && part === "related"}
  <aside class="article-related" aria-labelledby="article-related-heading">
    <div class="related-head">
      <div>
        <span class="eyebrow">Keep reading</span>
        <h2 id="article-related-heading">More from <em>{sectionLabel}</em></h2>
      </div>
      <a href={sectionHref} class="all">All {sectionLabel} articles →</a>
    </div>
    <div class="related-grid">
      {#each related as item (item.href)}
        <ArticleCard article={item} />
      {/each}
    </div>
  </aside>
{/if}

<style>
  .article-hero {
    margin: 0 0 28px;
  }
  figcaption {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-top: 10px;
    font-family: var(--mono);
    font-size: 11.5px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted);
  }
  figcaption a {
    color: var(--fg-2);
    letter-spacing: 0;
    text-transform: none;
  }
  figcaption a:hover {
    color: var(--signal-deep);
  }
  .article-related {
    margin-top: 64px;
    padding-top: 40px;
    border-top: 1px solid var(--line);
    font-family: var(--sans);
  }
  .related-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 24px;
  }
  .related-head h2 {
    margin: 8px 0 0;
    font-family: var(--sans);
    font-weight: 600;
    font-size: clamp(24px, 3vw, 34px);
    line-height: 1.05;
    letter-spacing: -0.035em;
    color: var(--fg);
    text-transform: none;
  }
  .related-head h2 em {
    font-family: var(--serif);
    font-style: italic;
    font-weight: 400;
    font-size: 1.08em;
  }
  .all {
    font-size: 14px;
    color: var(--fg-2);
  }
  .all:hover {
    color: var(--signal-deep);
  }
  .related-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
  }
  @media (max-width: 900px) {
    .related-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
