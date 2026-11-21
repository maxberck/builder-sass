import type { ComponentConfig } from "@measured/puck";

export type FeaturesProps = { heading: string; items: { title: string; description: string }[] };

export function Features({ heading, items }: FeaturesProps) {
  return (
    <section className="bg-background px-6 py-16 text-foreground">
      <h2 className="text-center text-3xl font-semibold">{heading}</h2>
      <div className="mx-auto mt-10 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((f, i) => (
          <div key={i} className="motion-card rounded-xl border border-border bg-card p-6 text-card-foreground">
            <h3 className="font-medium">{f.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{f.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export const FeaturesConfig: ComponentConfig<FeaturesProps> = {
  fields: {
    heading: { type: "text", label: "Heading" },
    items: {
      type: "array",
      label: "Features",
      arrayFields: { title: { type: "text" }, description: { type: "textarea" } },
      getItemSummary: (item) => item.title || "Feature",
    },
  },
  defaultProps: {
    heading: "Our services",
    items: [
      { title: "Service one", description: "Short description." },
      { title: "Service two", description: "Short description." },
      { title: "Service three", description: "Short description." },
    ],
  },
  render: Features,
};
