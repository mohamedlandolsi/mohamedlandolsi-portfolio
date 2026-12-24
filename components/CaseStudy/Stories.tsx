import { Children, isValidElement, type ReactElement, type ReactNode } from "react";

interface StoryProps {
  /** What broke. */
  name: string;
  /** What I changed, in one line. */
  fix: string;
  /** Shown from 5 minutes. The others follow with a button, and in "Everything". */
  first?: boolean;
  children: ReactNode;
}

/** One failure: what broke, what I changed, and the whole story inside. */
export function Story({ name, fix, first, children }: StoryProps) {
  const story = (
    <details className="case-story">
      <summary>
        <b>{name}</b> <span>{fix}</span>
      </summary>
      <div>{children}</div>
    </details>
  );
  return first ? story : <div data-from="3">{story}</div>;
}

export function Stories({ children }: { children: ReactNode }) {
  const stories = Children.toArray(children).filter((child): child is ReactElement<StoryProps> => isValidElement(child));
  const rest = stories.filter(({ props }) => !props.first).length;
  return (
    <div className="case-stories">
      {stories}
      {rest > 0 && (
        <button type="button" className="button" data-show-rest="">
          Show the other {rest}
        </button>
      )}
    </div>
  );
}
