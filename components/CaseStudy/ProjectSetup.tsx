import { getProject } from "@/lib/content";

/** The long description of a project and where it runs, for the full text. */
export function ProjectSetup({ slug }: { slug: string }) {
  const { one_liner, status } = getProject(slug);
  return (
    <>
      <p>{one_liner}</p>
      <p>
        <strong>Status.</strong> {status}
      </p>
    </>
  );
}

/** The tools of a project in one line. */
export function BuiltWith({ slug }: { slug: string }) {
  return (
    <p className="case-tools">
      <b>Built with</b> {getProject(slug).stack.join(", ")}
    </p>
  );
}
