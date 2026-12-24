import React from "react";

interface FormattedTextProps {
  text: string;
}

/**
 * Safely renders plain-text editorial content with paragraph breaks and "- " bullet lists
 * without using dangerouslySetInnerHTML.
 */
export function FormattedText({ text }: FormattedTextProps) {
  const blocks = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="editorial-prose">
      {blocks.map((block, blockIdx) => {
        const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
        const isBulletList = lines.every((line) => line.startsWith("- ") || line.startsWith("* "));

        if (isBulletList) {
          return (
            <ul key={blockIdx}>
              {lines.map((line, lineIdx) => (
                <li key={lineIdx}>{line.replace(/^[-*]\s+/, "")}</li>
              ))}
            </ul>
          );
        }

        // Mixed heading line followed by bullets
        if (
          lines.length > 1 &&
          lines[0].endsWith(":") &&
          lines.slice(1).every((l) => l.startsWith("- ") || l.startsWith("* "))
        ) {
          return (
            <div key={blockIdx}>
              <h3>{lines[0]}</h3>
              <ul>
                {lines.slice(1).map((line, lineIdx) => (
                  <li key={lineIdx}>{line.replace(/^[-*]\s+/, "")}</li>
                ))}
              </ul>
            </div>
          );
        }

        return (
          <p key={blockIdx}>
            {lines.map((line, lineIdx) => (
              <React.Fragment key={lineIdx}>
                {line}
                {lineIdx < lines.length - 1 ? <br /> : null}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
