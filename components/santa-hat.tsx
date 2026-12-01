import Image from "next/image";

// Sits over the "L" of the wordmark without taking up any space. Place it in
// a relative parent.
export function SantaHat() {
  return (
    <Image
      src="/seasonal/santa-hat.webp"
      alt=""
      width={192}
      height={148}
      unoptimized
      loading="eager"
      className="pointer-events-none absolute -left-[13px] -top-[7px] h-auto w-[27px] max-w-none rotate-[4deg] select-none"
    />
  );
}
