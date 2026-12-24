import { Box, Draw, Note, Wire } from "./Draw";

// The scheduled Claude agent and the one function it may write through (ADR-133, ADR-135).
export const caption = "";

const CHECKS = ["Recomputes the score from its parts", "Removes duplicates by domain, LinkedIn and email", "Rejects companies that sell sales tech"];

export function AgentPath() {
  return (
    <>
      <Draw layout="wide" size={[960, 146]}>
        {(arrows) => (
          <>
            <Wire arrows={arrows} d="M206 31H284" />
            <Wire arrows={arrows} d="M666 31H744" tone="human" />
            <Box at={[0, 0]} size={[204, 62]} title="Claude agent" note="scheduled, reads the web" />
            <Box at={[290, 0]} size={[374, 62]} title="One Postgres function" note="logs every call" tone="pass" />
            <Box at={[750, 0]} size={[210, 62]} title="My review" note="in the console" tone="human" />
            {CHECKS.map((check, index) => (
              <Note key={check} at={[290, 94 + index * 22]} anchor="start">
                {check}
              </Note>
            ))}
          </>
        )}
      </Draw>
      <Draw layout="narrow" size={[350, 346]}>
        {(arrows) => (
          <>
            <Wire arrows={arrows} d="M175 63V94" />
            <Wire arrows={arrows} d="M175 247V278" tone="human" />
            <Box at={[0, 0]} size={[350, 62]} title="Claude agent" note="scheduled, reads the web" />
            <Box at={[0, 98]} size={[350, 148]} title="One Postgres function" note="logs every call" tone="pass" />
            <Box at={[0, 282]} size={[350, 62]} title="My review" note="in the console" tone="human" />
            {CHECKS.map((check, index) => (
              <Note key={check} at={[175, 178 + index * 22]}>
                {check}
              </Note>
            ))}
          </>
        )}
      </Draw>
    </>
  );
}
