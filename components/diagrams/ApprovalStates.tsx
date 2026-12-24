import { Box, Draw, Note, Wire } from "./Draw";

// The states of a draft and every way between them, as the approval function in Postgres allows them (ADR-S10-2).
export const caption = "Asking for a re-draft replaces any draft that is not sent yet. The old one is superseded, and that is final.";

export function ApprovalStates() {
  return (
    <>
      <Draw layout="wide" size={[960, 240]}>
        {(arrows) => (
          <>
            <Wire arrows={arrows} d="M179 31H386" tone="human" />
            <Note at={[283, 20]}>I approve</Note>
            <Wire arrows={arrows} d="M571 31H774" tone="human" />
            <Note at={[673, 20]}>I send it by hand</Note>
            <Wire arrows={arrows} d="M150 63C158 118 200 148 236 176" />
            <Note at={[150, 128]} anchor="end">
              I edit
            </Note>
            <Wire arrows={arrows} d="M330 176C338 128 372 88 414 65" tone="human" />
            <Note at={[352, 110]} anchor="end">
              I approve
            </Note>
            <Wire arrows={arrows} d="M508 63C500 138 470 200 376 208" />
            <Note at={[512, 138]} anchor="start">
              an edit sends it back
            </Note>
            <Wire arrows={arrows} d="M66 63V174" />
            <Wire arrows={arrows} d="M34 176V66" />
            <Note at={[76, 164]} anchor="start">
              I reject
            </Note>
            <Box at={[0, 0]} title="Pending" note="a new draft" />
            <Box at={[390, 0]} title="Approved" tone="human" />
            <Box at={[778, 0]} title="Sent" tone="pass" />
            <Box at={[0, 178]} size={[128, 62]} title="Rejected" note="can be reopened" />
            <Box at={[196, 178]} title="Edited" note="needs approval again" />
          </>
        )}
      </Draw>
      <Draw layout="narrow" size={[350, 334]}>
        {(arrows) => (
          <>
            <Wire arrows={arrows} d="M66 63V132" tone="human" />
            <Note at={[76, 102]} anchor="start">
              I approve
            </Note>
            <Wire arrows={arrows} d="M66 199V268" tone="human" />
            <Note at={[76, 238]} anchor="start">
              I send it by hand
            </Note>
            <Wire arrows={arrows} d="M137 20H206" />
            <Note at={[171, 12]}>I reject</Note>
            <Wire arrows={arrows} d="M210 42H141" />
            <Wire arrows={arrows} d="M126 63C150 92 190 108 226 132" />
            <Note at={[196, 96]} anchor="start">
              I edit
            </Note>
            <Wire arrows={arrows} d="M210 156H141" tone="human" />
            <Note at={[175, 144]}>I approve</Note>
            <Wire arrows={arrows} d="M137 178H206" />
            <Note at={[172, 196]}>an edit</Note>
            <Box at={[0, 0]} size={[136, 62]} title="Pending" note="a new draft" />
            <Box at={[210, 0]} size={[140, 62]} title="Rejected" note="can be reopened" />
            <Box at={[0, 136]} size={[136, 62]} title="Approved" tone="human" />
            <Box at={[210, 136]} size={[140, 62]} title="Edited" note="approve again" />
            <Box at={[0, 272]} size={[136, 62]} title="Sent" tone="pass" />
          </>
        )}
      </Draw>
    </>
  );
}
