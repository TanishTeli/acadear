import { Shell, PageHeader } from "./platform";
export function PolicyPage({
  title,
  description,
  sections,
}: {
  title: string;
  description: string;
  sections: { title: string; text: string }[];
}) {
  return (
    <Shell>
      <PageHeader title={title} description={description} kicker="COMMUNITY & TRUST" />
      <div className="site-container page-main">
        <div className="info-banner mb-7">
          Draft platform policy for this prototype — requires owner review before launch.
        </div>
        <div className="prose-content">
          {sections.map((s) => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </section>
          ))}
        </div>
      </div>
    </Shell>
  );
}
