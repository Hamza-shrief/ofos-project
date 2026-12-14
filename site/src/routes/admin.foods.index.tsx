import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";

import { Pill } from "@/components/order-status";
import { pageTitle, table, tableWrap, td, th } from "@/components/ui-classes";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { flash } from "@/lib/flash";
import { formatEGP } from "@/lib/ofos-logic";
import { deleteFood, setFoodAvailability, useOfos } from "@/lib/ofos-store";
import type { FoodItem } from "@/lib/ofos-types";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/admin/foods/")({
  head: () => pageMeta("Food Items", "View, add, edit, enable, disable and delete OFOS food items."),
  component: FoodsPage,
});

function FoodsPage() {
  const s = useOfos();
  const foods = s.foods.filter((f) => !f.isDeleted);
  const [toDelete, setToDelete] = useState<FoodItem | null>(null);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={pageTitle}>Food Items</h1>
          <p className="mt-1 text-muted-foreground">Disabled items are hidden from customers.</p>
        </div>
        <Button asChild size="lg">
          <Link to="/admin/foods/new">
            <Plus className="size-4" /> Add food item
          </Link>
        </Button>
      </div>

      <div className={`${tableWrap} mt-6`}>
        <table className={`${table} min-w-[820px]`}>
          <thead>
            <tr>
              <th className={th}>ID</th>
              <th className={th}>Photo</th>
              <th className={th}>Name</th>
              <th className={th}>Category</th>
              <th className={`${th} text-right`}>Price</th>
              <th className={th}>Status</th>
              <th className={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {foods.map((f) => (
              <tr key={f.id} className={f.isAvailable ? "" : "bg-muted/50"}>
                <td className={`${td} text-muted-foreground`}>{f.id}</td>
                <td className={td}>
                  <img src={f.photo} alt="" width={64} height={48} loading="lazy" className="h-12 w-16 rounded-md bg-muted object-cover" />
                </td>
                <td className={`${td} font-semibold`}>{f.name}</td>
                <td className={td}>{s.categories.find((c) => c.id === f.categoryId)?.name ?? "—"}</td>
                <td className={`${td} text-right whitespace-nowrap`}>{formatEGP(f.price)}</td>
                <td className={td}>
                  <Pill tone={f.isAvailable ? "success" : "muted"}>{f.isAvailable ? "Enabled" : "Disabled"}</Pill>
                </td>
                <td className={td}>
                  <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link to="/admin/foods/$id/edit" params={{ id: String(f.id) }}>
                        Edit
                      </Link>
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-20"
                      onClick={() => {
                        setFoodAvailability(f.id, !f.isAvailable);
                        flash("success", `${f.name} is now ${f.isAvailable ? "disabled" : "enabled"}.`);
                      }}
                    >
                      {f.isAvailable ? "Disable" : "Enable"}
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => setToDelete(f)}>
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {foods.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                  No food items yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => (open ? null : setToDelete(null))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{toDelete?.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              The item is removed from the menu. Past orders keep its name and price.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!toDelete) return;
                deleteFood(toDelete.id);
                flash("success", `${toDelete.name} was deleted.`);
                setToDelete(null);
              }}
            >
              Yes, delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
