import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTopLink,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'

export function SiteHeader() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Classes</NavigationMenuTrigger>
          <NavigationMenuContent className="grid sm:w-[30rem] sm:grid-cols-2">
            <NavigationMenuLink
              href="#wheel"
              title="Wheel throwing"
              description="Six evenings, clay included"
            />
            <NavigationMenuLink href="#hand" title="Hand building" description="No wheel, no experience" />
            <NavigationMenuLink href="#glaze" title="Glazing days" description="Finish what you made" />
            <NavigationMenuLink href="#kids" title="For children" description="Saturdays, ages 7 to 12" />
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Studio</NavigationMenuTrigger>
          <NavigationMenuContent className="grid w-64">
            <NavigationMenuLink href="#hire" title="Hire a wheel" description="By the hour, weekdays" />
            <NavigationMenuLink href="#firing" title="Kiln firing" description="Bring your own pieces" />
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTopLink href="#visit">Visit</NavigationMenuTopLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
