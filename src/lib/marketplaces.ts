import { getAmazonTag } from "./env";
import { isValidAmazonAffiliateUrl, parseAmazonAffiliateUrl } from "./amazon";

export function amazonDestinations(link: string) {
  const tag = getAmazonTag();
  const parsed = parseAmazonAffiliateUrl(link);
  if (!parsed || !isValidAmazonAffiliateUrl(link, tag) ||
      parsed.url.searchParams.getAll("tag").length !== 1) return [];
  const url = parsed.url;
  url.protocol = "https:";
  const asin = url.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?:\/|$)/)?.[1];
  if (!/^(www\.)?amazon\.com$/.test(url.hostname)) return [];
  const destinations = [{ market: "US", host: "amazon.com", url: url.toString() }];
  if (!asin) return destinations;

  for (const [market, host, regionalTag] of [
    ["UK", "amazon.co.uk", process.env.AMAZON_ASSOCIATE_TAG_UK],
    ["CA", "amazon.ca", process.env.AMAZON_ASSOCIATE_TAG_CA],
    ["DE", "amazon.de", process.env.AMAZON_ASSOCIATE_TAG_DE],
  ] as const) {
    if (!regionalTag || regionalTag === tag || !/^[a-z0-9][a-z0-9-]{1,48}$/i.test(regionalTag)) continue;
    const target = new URL(`https://www.${host}/dp/${asin}`);
    target.searchParams.set("tag", regionalTag);
    destinations.push({ market, host, url: target.toString() });
  }
  return destinations;
}
