//【Sanity / Docs / Platform / APIs and SDKs / ASSET API / Presenting Images】
//【Use the image URL builder】https://www.sanity.io/docs/apis-and-sdks/presenting-images#k10f4e23a27e7

import imageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";

import { client } from "./client";

const builder = imageUrlBuilder(client);

export const urlFor = (source: SanityImageSource) => {
  return builder.image(source).url();
};
