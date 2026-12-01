import React from "react";
import { AppBreadcrumb, type BreadcrumbItem } from "@/components/ui";

export interface GamesPageHeaderProps {
  title: string;
  description: string;
  gameLabel?: string;
  locale: string;
}

/** Breadcrumb + h1 + intro for the educational games section. */
export default function GamesPageHeader({
  title,
  description,
  gameLabel,
  locale,
}: GamesPageHeaderProps) {
  const homeLabel =
    locale === "pt" ? "Início" : locale === "es" ? "Inicio" : "Home";
  const toolsLabel =
    locale === "pt" ? "Ferramentas" : locale === "es" ? "Herramientas" : "Tools";
  const gamesLabel =
    locale === "pt" ? "Jogos Educativos" : locale === "es" ? "Juegos Educativos" : "Educational Games";
  const prefix = locale === "en" ? "" : `/${locale}`;

  // On the hub, the games crumb is the current page; on a game page it links back.
  const crumbs: BreadcrumbItem[] = [
    { label: homeLabel, href: prefix || "/" },
    { label: toolsLabel, href: `${prefix}/tools` },
    gameLabel
      ? { label: gamesLabel, href: `${prefix}/tools/games` }
      : { label: gamesLabel, current: true },
  ];
  if (gameLabel) crumbs.push({ label: gameLabel, current: true });

  return (
    <>
      <div className="w-full pb-2 sm:pb-3">
        <AppBreadcrumb items={crumbs} />
      </div>
      <header className="mb-4 sm:mb-6 md:mb-8 pt-1 sm:pt-2 pb-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground break-words">
          {title}
        </h1>
        <p className="leading-relaxed text-label mt-2 max-w-3xl text-sm">
          {description}
        </p>
      </header>
    </>
  );
}
