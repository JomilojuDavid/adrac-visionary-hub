export interface RssFeedItem {
  title: string;
  link: string;
  pubDate: string;
  description?: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isRssFeedItem = (value: unknown): value is RssFeedItem => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.title === "string" &&
    typeof value.link === "string" &&
    typeof value.pubDate === "string" &&
    (value.description === undefined || typeof value.description === "string")
  );
};

export const parseRssFeedResponse = (value: unknown): RssFeedItem[] => {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    return [];
  }

  return value.items.filter(isRssFeedItem);
};
