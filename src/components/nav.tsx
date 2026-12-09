import Link from "next/link";
import { NebbulerWordmark } from "@/components/nebbuler-wordmark";
import { ExploreDropdown } from "@/components/tools-dropdown";
import { HomeAuthActions } from "@/components/auth-nav-actions";
import { getRevistaEditions } from "@/lib/official-content";
import { MastheadStrip } from "@/components/masthead-strip";

// Barra de navegación compartida — usada por todas las páginas públicas
// excepto el home (que la replica inline para integrarla con su propio
// ticker, que ya trae su propia fecha) y las páginas con contexto de un
// creador específico. `showMasthead` oculta la franja de fecha/edición
// cuando el caller ya tiene la suya (el home).
export default async function Nav({ showMasthead = true }: { showMasthead?: boolean } = {}) {
  const [latestEdition] = await getRevistaEditions(1);
  const revistaHref = latestEdition
    ? `/${latestEdition.creatorSlug}/${latestEdition.slug}`
    : "/revista";

  return (
    <>
      {showMasthead && <MastheadStrip />}
      <header className="sticky top-0 z-50 bg-[#F6F4F1]/98 backdrop-blur-sm border-b border-[#111]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-0 flex items-stretch justify-between h-14">
        <Link href="/" className="flex items-center border-r border-[#E0E0E0] pr-3 sm:pr-6 mr-0 shrink-0">
          <NebbulerWordmark size={22} />
        </Link>

        <nav className="hidden md:flex items-center gap-0 flex-1 pl-0">
          <ExploreDropdown />
          <Link
            href={revistaHref}
            className="h-full flex items-center px-5 text-[12px] font-medium tracking-[0.04em] text-[#555] hover:text-[#111] hover:bg-[#F0EEEA] border-r border-[#E5E2DC] transition-colors"
          >
            La Revista
          </Link>
          <Link
            href="/servicios"
            className="h-full flex items-center px-5 text-[12px] font-medium tracking-[0.04em] text-[#555] hover:text-[#111] hover:bg-[#F0EEEA] border-r border-[#E5E2DC] transition-colors"
          >
            Servicios
          </Link>
        </nav>

        <Link
          href="/servicios"
          className="md:hidden ml-auto flex items-center px-2 text-[11px] font-medium text-[#555] hover:text-[#111]"
        >
          Servicios
        </Link>

        <HomeAuthActions />
      </div>
      </header>
    </>
  );
}
