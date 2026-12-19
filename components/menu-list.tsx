import type { MenuItem } from "@/lib/types";
import { FOOD_CATEGORIES } from "@/lib/utils";
import { Photo } from "./photo";

/** The menu in the order it is served. */
export function MenuList({ items }: { items: MenuItem[] }) {
  return (
    <div className="grid gap-6">
      {FOOD_CATEGORIES.map((course) => {
        const dishes = items.filter((i) => i.category === course);
        if (!dishes.length) return null;
        return (
          <section key={course}>
            <h3 className="border-b-2 border-leaf pb-1 text-leaf">{course}</h3>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {dishes.map((dish, i) => (
                <li key={dish._id ?? i} className="flex h-full gap-3 rounded-box border border-line bg-white p-3">
                  {dish.image && <Photo src={dish.image} alt={dish.name} className="size-16 shrink-0 rounded-box" />}
                  <div>
                    <p className="font-semibold">{dish.name}</p>
                    <p className="text-sm text-muted">{dish.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
