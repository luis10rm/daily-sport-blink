import { useNavigate } from "react-router-dom";
import { Cpu, ChevronDown, Menu } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ChannelSwitcher } from "@/components/ChannelSwitcher";
import { useReviewCategories } from "@/hooks/useReviews";
import { PatronBar } from "@/components/PatronBar";
import { isTapGesture } from "@/lib/tapGuard";

/**
 * Uses <a> + onClick/onTouchEnd + navigate() pattern instead of <Link> to avoid
 * iOS Safari double-tap requirement (first tap = focus, second = click).
 */
const useNavLink = () => {
  const navigate = useNavigate();
  return (to: string) => ({
    href: to,
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      navigate(to);
    },
    onTouchEnd: (e: React.TouchEvent<HTMLAnchorElement>) => {
      if (!isTapGesture()) return;
      e.preventDefault();
      navigate(to);
    },
  });
};

export const ReckiHeader = () => {
  const { data: categories = [] } = useReviewCategories();
  const navLink = useNavLink();

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-card">
        <div className="container flex min-h-20 flex-wrap items-center gap-x-6 gap-y-0 py-3">
          <a {...navLink("/tech")} className="flex shrink-0 items-center gap-3 hover:opacity-80 transition-opacity touch-manipulation">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Cpu className="h-5 w-5" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-foreground">Tech</span>
          </a>

          <ChannelSwitcher className="order-last mt-3 w-full lg:order-none lg:mt-0 lg:w-auto" />

          <nav aria-label="Nawigacja Tech" className="ml-auto hidden items-center gap-3 lg:flex">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-1 px-2 text-muted-foreground touch-manipulation">
                  <span>Kategorie</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {categories.map((c) => (
                  <DropdownMenuItem key={c.id} asChild>
                    <a {...navLink(`/tech/kategoria/${c.slug}`)} className="cursor-pointer">
                      {c.name}
                    </a>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Otwórz menu" title="Otwórz menu" className="h-11 w-11 rounded-control border-border bg-card text-muted-foreground touch-manipulation lg:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="max-h-[65vh] w-64 overflow-y-auto">
                <div className="px-2 py-2 text-xs font-semibold text-muted-foreground">Kategorie</div>
                {categories.map((c) => (
                  <DropdownMenuItem key={c.id} asChild>
                    <a {...navLink(`/tech/kategoria/${c.slug}`)} className="min-h-11 cursor-pointer touch-manipulation">
                      {c.name}
                    </a>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <PatronBar />
    </>
  );
};
