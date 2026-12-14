import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type ChangeEvent, type FormEvent } from "react";

import { Field } from "@/components/form-field";
import { card, pageTitle, textLink } from "@/components/ui-classes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { flash, flashNext } from "@/lib/flash";
import { saveFood, useOfos } from "@/lib/ofos-store";
import type { FieldErrors, FoodItem } from "@/lib/ofos-types";

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

/** Shrinks the chosen photo so it fits in the browser's storage. */
async function fileToPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 800 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function FoodForm({ food }: { food?: FoodItem }) {
  const state = useOfos();
  const navigate = useNavigate();
  const [name, setName] = useState(food?.name ?? "");
  const [description, setDescription] = useState(food?.description ?? "");
  const [price, setPrice] = useState(food ? food.price.toFixed(2) : "");
  const [categoryId, setCategoryId] = useState(food ? String(food.categoryId) : "");
  const [isAvailable, setIsAvailable] = useState(food?.isAvailable ?? true);
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  async function choosePhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setPhoto(null);
    setPhotoError("");
    if (!file) return;
    if (!/\.(png|jpe?g|webp|gif)$/i.test(file.name) || !file.type.startsWith("image/")) {
      setPhotoError("The photo must be an image file (PNG, JPG, WEBP or GIF).");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      void navigate({ to: "/error/$code", params: { code: "413" } });
      return;
    }
    try {
      setPhoto(await fileToPhoto(file));
    } catch {
      setPhotoError("This image could not be read. Choose another photo.");
      e.target.value = "";
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const result = saveFood(food?.id ?? null, {
      name,
      description,
      price,
      categoryId: categoryId === "" ? null : Number(categoryId),
      photo,
      isAvailable,
    });
    if (!result.ok || photoError) {
      setErrors(result.ok ? {} : result.errors);
      flash("error", "The food item was not saved. Please correct the highlighted fields.");
      return;
    }
    flashNext("success", food ? `${name.trim()} was updated.` : `${name.trim()} was added to the menu.`);
    void navigate({ to: "/admin/foods" });
  }

  const preview = photo ?? food?.photo;

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/admin/foods" className={textLink}>
        ← Back to food items
      </Link>
      <h1 className={`${pageTitle} mt-3`}>{food ? `Edit: ${food.name}` : "Add Food Item"}</h1>
      <form onSubmit={submit} noValidate className={`${card} mt-6 space-y-5 p-6 sm:p-8`}>
        {errors["form"] ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {errors["form"]}
          </p>
        ) : null}
        <Field id="name" label="Name" error={errors["name"]}>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="categoryId" label="Category" error={errors["categoryId"]}>
            <select
              id="categoryId"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-hidden"
            >
              <option value="">Choose a category…</option>
              {state.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field id="price" label="Price (EGP)" error={errors["price"]}>
            <Input id="price" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" />
          </Field>
        </div>
        <Field id="description" label="Description / ingredients" error={errors["description"]}>
          <Textarea id="description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_12rem]">
          <Field
            id="photo"
            label="Photo"
            error={photoError || errors["photo"]}
            hint={food ? "Leave empty to keep the current photo. Max 2 MB." : "PNG, JPG, WEBP or GIF. Max 2 MB."}
          >
            <Input id="photo" type="file" accept=".png,.jpg,.jpeg,.webp,.gif" onChange={(e) => void choosePhoto(e)} />
          </Field>
          {preview ? (
            <img src={preview} alt="Photo preview" className="aspect-[4/3] w-full rounded-lg border bg-muted object-cover" />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center rounded-lg border border-dashed text-xs text-muted-foreground">
              No photo yet
            </div>
          )}
        </div>
        <label className="flex items-center gap-3 text-sm font-medium">
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
            className="size-4 accent-(--primary)"
          />
          Enabled (shown to customers on the menu)
        </label>
        <div className="flex flex-col gap-2 border-t pt-5 sm:flex-row">
          <Button type="submit" size="lg">
            {food ? "Save changes" : "Add food item"}
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/admin/foods">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
