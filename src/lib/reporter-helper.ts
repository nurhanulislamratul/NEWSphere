/**
 * Helper to strictly show whatever News Author / Reporter title is saved in the Database for that news.
 */
export function getReporterTitle(news: {
  authorTitle?: string | null;
  reporterName?: string | null;
  author?: { name?: string | null } | null;
  category?: { name?: string; slug?: string } | null;
  subCategory?: { name?: string; slug?: string } | null;
}): string {
  if (news.authorTitle && news.authorTitle.trim() && news.authorTitle !== 'null') {
    return news.authorTitle.trim();
  }

  if (news.reporterName && news.reporterName.trim() && news.reporterName !== 'null') {
    return news.reporterName.trim();
  }

  if (
    news.author?.name &&
    news.author.name.trim() &&
    !['Admin', 'admin', 'administrator', 'null'].includes(news.author.name.trim())
  ) {
    return news.author.name.trim();
  }

  return 'নিজস্ব প্রতিবেদক';
}

