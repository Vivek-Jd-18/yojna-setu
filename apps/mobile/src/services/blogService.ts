import { SupportedLanguageCode } from '../localization';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export interface BlogArticleItem {
  id: string;
  slug: string;
  title: string;
  short_description: string | null;
  body: string;
  category: string;
  source_reference: string | null;
  published_at: string | null;
}

export const blogService = {
  async listPublishedArticles(
    language: SupportedLanguageCode
  ): Promise<BlogArticleItem[]> {
    if (!isSupabaseConfigured()) return [];
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('blog_articles')
      .select(
        'id, slug, title, short_description, body, category, source_reference, published_at, blog_article_translations(language_code, title, short_description, body, review_status)'
      )
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(30);

    if (error) throw error;

    return (data ?? []).map((row: Record<string, unknown>) => {
      const translations =
        (row.blog_article_translations as Array<Record<string, unknown>>) ?? [];
      const approved = translations.find(
        (tr) => tr.language_code === language && tr.review_status === 'approved'
      );

      return {
        id: String(row.id),
        slug: String(row.slug),
        title: String(approved?.title ?? row.title),
        short_description: (approved?.short_description ?? row.short_description) as string | null,
        body: String(approved?.body ?? row.body),
        category: String(row.category),
        source_reference: row.source_reference as string | null,
        published_at: row.published_at as string | null,
      };
    });
  },
};
