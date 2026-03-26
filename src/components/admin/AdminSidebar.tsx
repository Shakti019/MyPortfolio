"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Users, FileStack, Briefcase, GraduationCap, Mail, Menu, FolderKanban, Component, Palette, Linkedin, Lightbulb, Trophy } from "lucide-react"

import { cn } from "@/lib/utils"
// Use buttonVariants from separate file to avoid conflicts if needed, or stick to button usage
import { buttonVariants } from "@/components/ui/button-variants" 
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet"

const sidebarNavItems = [
  {
    title: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "Global Design",
    href: "/admin/design",
    icon: Palette,
  },
  {
    title: "Projects",
    href: "/admin/projects",
    icon: FolderKanban,
  },
  {
    title: "Hero Section",
    href: "/admin/hero", 
    icon: Component,
  },
  {
    title: "Contact",
    href: "/admin/contact", 
    icon: Mail,
  },
  {
    title: "LinkedIn Import",
    href: "/admin/linkedin",
    icon: Linkedin,
  },
  {
    title: "Research & Innovation",
    href: "/admin/research",
    icon: Lightbulb,
  },
  {
    title: "Achievements",
    href: "/admin/achievements",
    icon: Trophy,
  },
]

interface SidebarProps extends React.HTMLAttributes<HTMLElement> {}

export function AdminSidebar({ className, ...props }: SidebarProps) {
  const pathname = usePathname()

  return (
    <nav
      className={cn(
        "flex space-x-2 lg:flex-col lg:space-x-0 lg:space-y-1",
        className
      )}
      {...props}
    >
      {sidebarNavItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            buttonVariants({ variant: "ghost" }),
            pathname === item.href
              ? "bg-muted hover:bg-muted"
              : "hover:bg-transparent hover:underline",
            "justify-start"
          )}
        >
          <item.icon className="mr-2 h-4 w-4" />
          {item.title}
        </Link>
      ))}
    </nav>
  )
}

export function MobileSidebar() {
    const pathname = usePathname();

    return (
        <Sheet>
            <SheetTrigger className={cn(buttonVariants({ variant: "outline", size: "icon" }), "md:hidden")}>
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle Menu</span>
            </SheetTrigger>
            <SheetContent side="left" className="pr-0">
                <SheetTitle className="mb-4 text-lg font-bold">Menu</SheetTitle>
                <div className="flex flex-col space-y-3">
                    {sidebarNavItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center text-sm font-medium transition-colors hover:text-primary",
                                pathname === item.href ? "text-primary" : "text-muted-foreground"
                            )}
                        >
                            <item.icon className="mr-2 h-4 w-4" />
                            {item.title}
                        </Link>
                    ))}
                </div>
            </SheetContent>
        </Sheet>
    )
}
