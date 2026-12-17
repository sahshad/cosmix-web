import React from "react";
import { TrendingUp } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { formatCount } from "@/lib/utils";

const trendingTopics = [
  { tag: "CosmixLaunch", posts: 125000, color: "from-[#60a5fa] to-[#3b82f6]" },
  { tag: "Nextjs14", posts: 89000, color: "from-[#4ade80] to-[#22c55e]" },
  { tag: "UIUXDesign", posts: 45000, color: "from-[#facc15] to-[#eab308]" },
  { tag: "WebDevelopment", posts: 32000, color: "from-[#fb7185] to-[#f43f5e]" },
  { tag: "IndieHacker", posts: 28000, color: "from-[#a78bfa] to-[#8b5cf6]" },
];

export function TrendingTopics() {
  const t = useTranslations("explore");
  const locale = useLocale();

  return (
    <div>
      <h2 className="text-lg font-extrabold mb-4 flex items-center gap-2 text-foreground">
        <TrendingUp className="h-5 w-5 text-vivid-blue" />
        {t("trendingTopics.title")}
      </h2>
      <div className="flex gap-4 overflow-x-auto py-4 -mx-6 px-6 lg:mx-0 lg:px-0 custom-scrollbar snap-x">
        {trendingTopics.map((topic, idx) => (
          <div
            key={idx}
            className={`shrink-0 w-42.5 h-22.5 rounded-2xl bg-linear-to-br ${topic.color} p-4 relative overflow-hidden shadow-lg snap-center`}
          >
            <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-white/20 rounded-full blur-xl"></div>
            <div className="relative z-10 h-full flex flex-col justify-between text-white">
              <span className="font-extrabold text-[15px] truncate">
                #{topic.tag}
              </span>
              <span className="text-sm font-medium text-white/80">
                {t("trendingTopics.posts", { count: formatCount(topic.posts, undefined, locale) })}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
