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
// cuando el caller ya tiene la suya (el home). `showLogo` oculta el logo
// chico de esta barra cuando la página ya trae su propio masthead con el
// logo grande debajo (el home): tenerlo en los dos lugares era redundante.
export default async function Nav({ showMasthead = true, showLogo = true }: { showMasthead?: boolean; showLogo?: boolean } = {}) {
  const [latestEdition] = await getRevistaEditions(1);
  const revistaHref = latestEdition
    ? `/${latestEdition.creatorSlug}/${latestEdition.slug}`
    : "/revista";

  return (
    <>
      {showMasthead && <MastheadStrip />}
      <header className="sticky top-0 z-50 bg-white border-b border-[#0D0D0D]/[0.12]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-0 flex items-stretch justify-between min-h-11">
        {showLogo && (
          <Link href="/" className="flex items-center border-r border-[#E0E0E0] pr-3 sm:pr-6 mr-0 shrink-0">
            <NebbulerWordmark size={22} />
          </Link>
        )}

        <nav className="hidden md:flex items-center gap-0 flex-1 pl-0">
          <ExploreDropdown />
          <Link
            href={revistaHref}
            className="h-full flex items-center px-5 text-[12.5px] font-medium text-[#0D0D0D] hover:bg-[#F8F7F5] transition-colors"
          >
            La Revista
          </Link>
          <Link
            href="/servicios"
            className="h-full flex items-center px-5 text-[12.5px] font-medium text-[#0D0D0D] hover:bg-[#F8F7F5] transition-colors"
          >
            Servicios
          </Link>
          <Link
            href="/radar/semillero"
            className="h-full flex items-center px-5 text-[12.5px] font-medium text-[#0D0D0D] hover:bg-[#F8F7F5] transition-colors"
          >
            Semillero
          </Link>
        </nav>

        <Link
          href="/radar/semillero"
          className="md:hidden ml-auto flex items-center px-2 text-[11px] font-medium text-[#0D0D0D]"
        >
          Semillero
        </Link>
        <Link
          href="/servicios"
          className="md:hidden flex items-center px-2 text-[11px] font-medium text-[#0D0D0D]"
        >
          Servicios
        </Link>

        <HomeAuthActions />
      </div>
      </header>
    </>
  );
}
