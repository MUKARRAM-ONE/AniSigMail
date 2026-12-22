export const CLIENT_IDS = ["gmail", "outlook", "apple-mail", "other"] as const;
export type ClientId = (typeof CLIENT_IDS)[number];

export type ClientProfile = {
  label: string;
  maxHtmlChars: number | null;
  animation: "expected" | "varies";
  /** True only after a real message has been sent and seen to animate. */
  verified: boolean;
  steps: string[];
};

const PICTURE_MISSING = "If the picture is missing, download the GIF and add it with the editor's image button.";

export const CLIENTS: Record<ClientId, ClientProfile> = {
  gmail: {
    label: "Gmail",
    maxHtmlChars: 10_000,
    animation: "expected",
    verified: false,
    steps: [
      "Open the gear menu, then See all settings.",
      "Under General, find Signature and choose Create new.",
      "Click in the signature box and paste.",
      "Choose it for new messages, then Save Changes at the bottom.",
      PICTURE_MISSING,
    ],
  },
  outlook: {
    label: "Outlook",
    maxHtmlChars: null,
    animation: "varies",
    verified: false,
    steps: [
      "New Outlook and web: open Settings, then Accounts, then Signatures.",
      "Classic Outlook: open File, Options, Mail, then Signatures.",
      "Create a signature, paste, and save.",
      PICTURE_MISSING,
    ],
  },
  "apple-mail": {
    label: "Apple Mail",
    maxHtmlChars: null,
    animation: "expected",
    verified: false,
    steps: [
      "Open Mail, Settings, then Signatures.",
      "Pick your account and press the plus button.",
      'Turn off "Always match my default message font".',
      "Select the sample text and paste over it.",
    ],
  },
  other: {
    label: "Other",
    maxHtmlChars: null,
    animation: "varies",
    verified: false,
    steps: ["Open your email app's signature settings.", "Paste into the signature box and save.", PICTURE_MISSING],
  },
};

export function isClientId(value: string): value is ClientId {
  return CLIENT_IDS.some((id) => id === value);
}

export function checkClient(id: ClientId, html: string, hasPublicGif: boolean): string[] {
  const { label, maxHtmlChars, animation } = CLIENTS[id];
  return [
    maxHtmlChars !== null &&
      html.length > maxHtmlChars &&
      `${label} allows ${maxHtmlChars.toLocaleString("en-US")} characters and this signature has ${html.length.toLocaleString("en-US")}. Shorten links or remove some details.`,
    !hasPublicGif &&
      `Pasting this HTML into ${label} needs a public link to the GIF. Put signature.gif on Google Drive, share it as "Anyone with the link", and add the link as hostedGifUrl.`,
    animation === "varies" && `Some ${label} versions show only the first frame, which is a complete signature.`,
  ].filter((warning) => warning !== false);
}
