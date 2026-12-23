import Image from "next/image";
import { BookOpen } from "lucide-react";

interface Props {
  src: string | null;
  sizes: string;
  priority?: boolean;
}

/** fills its (relative) parent; the title next to it already describes it */
export function StoryImage({ src, sizes, priority }: Props) {
  if (!src) {
    return (
      <div className="flex h-full items-center justify-center bg-[#E5EEFF] text-sell-blue/40">
        <BookOpen size={40} />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes={sizes}
      priority={priority}
      className="object-cover transition duration-300 group-hover:scale-[1.03]"
    />
  );
}
