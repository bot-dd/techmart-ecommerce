"use client";

export default function TopBar({ text }: { text: string }) {
  return (
    <div className="bg-primary text-white text-xs sm:text-sm py-1.5 text-center font-medium tracking-wide">
      <div className="max-w-7xl mx-auto px-4">{text}</div>
    </div>
  );
}
