import type { MetadataRoute } from "next";
import {getAllPosts} from "@/lib/blog";

export default function sitemap(): MetadataRoute.Sitemap {
  const root = "https://wenhaogege.dpdns.org";
  return [
    ...["/", "/projects", "/experience", "/blog"].map(path => ({url: root + path})),
    ...getAllPosts().map(post => ({url: root + "/blog/" + encodeURIComponent(post.slug)})),
  ];
}
