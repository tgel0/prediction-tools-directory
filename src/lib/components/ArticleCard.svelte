<script lang="ts">
  import ArticleCover from "$lib/components/ArticleCover.svelte";
  import type { Article } from "$lib/data/articles";

  export let article: Article;
  export let featured = false;
  /** Lay the featured card out with the cover beside the text on wide screens (lead card on /compare). */
  export let horizontal = false;
</script>

<a href={article.href} class="article-card" class:featured class:horizontal>
  <div class="cover-frame">
    <ArticleCover cover={article.cover} />
  </div>
  <div class="body">
    <span class="k">{article.kicker}</span>
    <h3>{article.title}</h3>
    <p>{article.dek}</p>
    <span class="more">{article.cta} <span class="arrow">→</span></span>
  </div>
</a>

<style>
  .article-card {
    display: flex;
    flex-direction: column;
    border-radius: var(--r-lg);
    background: var(--card);
    border: 1px solid var(--line);
    overflow: hidden;
    color: var(--fg);
    transition: transform 0.4s var(--ease), box-shadow 0.4s var(--ease), border-color 0.4s;
  }
  .article-card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-2);
    border-color: var(--line-strong);
  }
  .cover-frame {
    border-bottom: 1px solid var(--line);
  }
  .body {
    padding: 20px 22px 24px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
  }
  .k {
    font-family: var(--mono);
    font-size: 11px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--muted);
  }
  h3 {
    font-family: var(--sans);
    font-weight: 560;
    font-size: 21px;
    line-height: 1.14;
    letter-spacing: -0.035em;
    margin: 2px 0 0;
    text-wrap: balance;
  }
  .featured h3 {
    font-size: clamp(22px, 2.2vw, 28px);
  }
  /* Featured lead card on /compare: cover beside the text on wide screens. */
  @media (min-width: 768px) {
      .featured.horizontal {
      display: grid;
      grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
      align-items: stretch;
    }
    .featured.horizontal .cover-frame {
      border-bottom: 0;
      border-right: 1px solid var(--line);
    }
    .featured.horizontal .body {
      justify-content: center;
      padding: 28px 32px;
    }
  }
  p {
    margin: 0;
    font-size: 14px;
    color: var(--muted);
    line-height: 1.5;
  }
  .more {
    margin-top: auto;
    padding-top: 14px;
    font-size: 13.5px;
    font-weight: 520;
    display: inline-flex;
    gap: 6px;
    align-items: center;
    color: var(--fg);
  }
  .arrow {
    transition: transform 0.3s var(--ease);
  }
  .article-card:hover .arrow {
    transform: translateX(4px);
  }
  .article-card:hover .more {
    color: var(--signal-deep);
  }
</style>
