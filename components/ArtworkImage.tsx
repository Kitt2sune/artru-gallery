"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { ARTWORK_IMAGE_PLACEHOLDER, resolveArtworkImageSrc } from "@/lib/artwork-image";

type ArtworkImageProps = Omit<ImageProps, "src"> & {
  src: string;
};

export function ArtworkImage({ src, alt, onError, ...rest }: ArtworkImageProps) {
  const [currentSrc, setCurrentSrc] = useState(() => resolveArtworkImageSrc(src));

  return (
    <Image
      {...rest}
      src={currentSrc}
      alt={alt}
      onError={(event) => {
        if (currentSrc !== ARTWORK_IMAGE_PLACEHOLDER) {
          setCurrentSrc(ARTWORK_IMAGE_PLACEHOLDER);
        }
        onError?.(event);
      }}
    />
  );
}
