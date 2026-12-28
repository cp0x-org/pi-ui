import type {NavGroup} from "./AppShell.js";

/**
 * The header menus every cp0x interface shares. They mirror the "More" menu of cp0x.com
 * (cp0x-org/cp0x-com, vue/src/pages/front/components/exploreMenu.js): its sections become the
 * dropdowns Permissionless, Tools and Dashboards, and its Resources column becomes "Explore cp0x",
 * led by a link to cp0x.com itself. Titles, descriptions and icons are that menu's own; the icons are
 * loaded from cp0x.com, where the site keeps them. Update this file when that menu changes.
 */
export type Cp0xNavLanguage = "en" | "ru" | "zh";

type Text = string | Record<Cp0xNavLanguage, string>;
type Item = {label: Text; description?: Text; icon: string; href: string};
type Section = {label: Text; items: Item[]};

const ICONS = "https://cp0x.com/uploads/icons/";

const SECTIONS: Section[] = [
  {
    label: "Permissionless",
    items: [
      {label: "Aave", icon: "aave.svg", href: "https://aave.cp0x.com"},
      {label: "Morpho", icon: "morpho.svg", href: "https://morpho.cp0x.com"},
      {label: "Euler", icon: "euler.svg", href: "https://euler.cp0x.com"},
      {label: "Uniswap", icon: "uniswap.svg", href: "https://uniswap.cp0x.com"},
      {label: "Spark", icon: "spark.svg", href: "https://spark.cp0x.com"},
      {
        label: {en: "All interfaces", ru: "Все интерфейсы", zh: "全部接口"},
        description: {en: "10+ more protocols", ru: "ещё 10+ протоколов", zh: "还有 10+ 个协议"},
        icon: "pi.svg",
        href: "https://pi.cp0x.com",
      },
    ],
  },
  {
    label: {en: "Tools", ru: "Инструменты", zh: "工具"},
    items: [
      {
        label: "Wrap",
        description: {
          en: "Wrap and unwrap native tokens into their wrapped versions",
          ru: "Преобразование собственных токенов блокчейна в их обернутые версии",
          zh: "将原生区块链代币转换为包装代币",
        },
        icon: "wrap.png",
        href: "https://wrap.cp0x.com",
      },
      {
        label: "Akash Console",
        description: {
          en: "Deploy and manage decentralized cloud infrastructure on Akash Network",
          ru: "Развертывайте и управляйте децентрализованной инфраструктурой облака на сети Akash",
          zh: "在 Akash 网络上部署和管理去中心化的云计算基础设施",
        },
        icon: "akash.svg",
        href: "https://akash.cp0x.com",
      },
      {
        label: "HL Recovery",
        description: {
          en: "Get your assets out of Hyperliquid.",
          ru: "Получите свои активы из Hyperliquid.",
          zh: "从 Hyperliquid 获取您的资产。",
        },
        icon: "hlrecovery.gif",
        href: "https://hlrecovery.cp0x.com",
      },
      {
        label: ".gwei",
        description: {
          en: ".gwei is an ownerless namespace on Ethereum",
          ru: ".gwei - это бесхозный пространства на Ethereum",
          zh: ".gwei - 以太坊上的无主命名空间",
        },
        icon: "gwei.svg",
        href: "https://gwei.cp0x.com",
      },
      {
        label: "Swap",
        description: {
          en: "Swap tokens across chains with the best available routes",
          ru: "Обмен токенов между сетями по лучшим доступным маршрутам",
          zh: "跨链兑换代币，选择最佳可用路径",
        },
        icon: "swap.svg",
        href: "https://swap.cp0x.com",
      },
    ],
  },
  {
    label: "Dashboards",
    items: [
      {
        label: "Perp DEX Vaults",
        description: {en: "Curated DeFi vaults and yields", ru: "Курируемые DeFi-волты и доходности", zh: "精选 DeFi 金库与收益"},
        icon: "vaults.svg",
        href: "https://cp0x.com/perp-dex-vaults",
      },
      {
        label: "x402",
        description: "Facilitators verify and settle x402 payments and index paid services.",
        icon: "x402.svg",
        href: "https://x402.cp0x.com",
      },
      {
        label: "RWA Explorer",
        description: {
          en: "Explore tokenized stocks and compare their DeFi opportunities",
          ru: "Исследуйте токенизированные акции и сравните их DeFi возможности",
          zh: "探索代币化股票并比较它们的 DeFi 机会",
        },
        icon: "rwa.svg",
        href: "https://rwa.cp0x.com",
      },
      {
        label: "Restricted",
        description: {
          en: "Track and analyze how DeFi and Web3 interfaces restrict user access",
          ru: "Отслеживайте и анализируйте, как DeFi и Web3 интерфейсы ограничивают доступ пользователей",
          zh: "跟踪和分析 DeFi 和 Web3 接口如何限制用户访问",
        },
        icon: "restricted.svg",
        href: "https://restricted.cp0x.com",
      },
      {
        label: "DAO",
        description: {en: "cp0x governance activity across 20+ DAOs", ru: "Активность cp0x в управлении 20+ DAO", zh: "cp0x 在 20+ 个 DAO 中的治理活动"},
        icon: "dao.svg",
        href: "https://dao.cp0x.com",
      },
      {
        label: "DeFi DNA",
        description: {en: "DeFi risk feeds side by side, verbatim", ru: "DeFi risk-фиды бок о бок, как опубликовано", zh: "并排对照 DeFi 风险数据源原文"},
        icon: "defi-dna.svg",
        href: "https://defidna.io",
      },
    ],
  },
  {
    label: "Explore cp0x",
    items: [
      {
        label: "cp0x",
        description: {en: "Liquidity hub: deals, community, education", ru: "Хаб ликвидности: сделки, комьюнити, обучение", zh: "流动性中心：交易、社区与教育"},
        icon: "about.svg",
        href: "https://cp0x.com",
      },
      {
        label: "Learn",
        description: {en: "Articles, knowledge maps and emulators", ru: "Статьи, карта знаний и эмуляторы", zh: "文章、知识地图与交互模拟器"},
        icon: "learn.svg",
        href: "https://learn.cp0x.com",
      },
      {
        label: {en: "Loyalty", ru: "Loyalty", zh: "忠诚度"},
        description: {en: "Loyalty program and ranks", ru: "Программа лояльности и звания", zh: "忠诚度计划与等级"},
        icon: "loyalty.svg",
        href: "https://cp0x.com/loyalty",
      },
      {
        label: {en: "Docs", ru: "Документация", zh: "文档"},
        description: {en: "Guides, reports and documentation", ru: "Гайды, отчёты и документация", zh: "指南、报告与文档"},
        icon: "docs.svg",
        href: "https://cp0x.com/docs",
      },
      {
        label: {en: "Blog", ru: "Блог", zh: "博客"},
        description: {en: "News, research and updates", ru: "Новости, исследования и апдейты", zh: "新闻、研究与动态"},
        icon: "blog.svg",
        href: "https://cp0x.com/blog",
      },
      {
        label: {en: "About", ru: "О нас", zh: "关于我们"},
        description: {en: "Who we are and what we build", ru: "Кто мы и что делаем", zh: "我们是谁以及我们在做什么"},
        icon: "about.svg",
        href: "https://cp0x.com/about",
      },
      {
        label: {en: "Media Kit", ru: "Media Kit", zh: "媒体工具包"},
        description: {en: "Logos and brand assets", ru: "Логотипы и бренд-материалы", zh: "标志与品牌素材"},
        icon: "media-kit.svg",
        href: "https://cp0x.com/about#media-kit",
      },
      {
        label: {en: "Our bot", ru: "Наш бот", zh: "我们的机器人"},
        description: {en: "Deals, OTC and vault tracking", ru: "Сделки, OTC и трекинг волтов", zh: "交易、OTC 与金库追踪"},
        icon: "telegram.svg",
        href: "https://t.me/cp0x_v2_bot",
      },
    ],
  },
];

/** Picks the menu language from an interface locale such as "zh-CN"; anything unknown reads as English. */
function languageOf(locale: string | undefined): Cp0xNavLanguage {
  const language = locale?.toLowerCase().split(/[-_]/)[0];
  return language === "ru" || language === "zh" ? language : "en";
}

/**
 * The shared dropdowns for `AppShell`'s `nav`, in the given language. Every link opens in a new tab,
 * so a visitor does not lose the state of the interface they are in.
 */
export function cp0xNav(locale?: string): NavGroup[] {
  const language = languageOf(locale);
  const text = (value: Text) => (typeof value === "string" ? value : value[language]);
  return SECTIONS.map(({label, items}) => ({
    label: text(label),
    items: items.map(({label: itemLabel, description, icon, href}) => ({
      label: text(itemLabel),
      href,
      newTab: true,
      icon: ICONS + icon,
      ...(description === undefined ? {} : {description: text(description)}),
    })),
  }));
}
