import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/projects", "/experience", "/life"].map(path => ({
    url: new URL(path, "https://wenhaogege.dpdns.org").href,
  }));
}
