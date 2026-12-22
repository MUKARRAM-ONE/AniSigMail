# Feature Specification: Animated Email Signature Creator

**Feature Branch**: `001-animated-email-signature`

**Created**: 2026-12-22

**Status**: Draft

**Input**: User description: "Animated email signature creator. Anyone can build and customize their own signature (details, photo/logo, links, colors, template, animation style), see a live animated preview, and export it for their email client with animation that really plays in email (GIF-based, with a good static first frame where animation is unsupported). Also ship an agent skill so AI agents such as Claude can generate animated signatures from a user's details and preferences without the web UI, using the same generation engine. Reference: https://github.com/noluyorAbi/signature-studio (inspiration, not a copy)."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create and export an animated signature (Priority: P1)

A person opens the creator, enters their details, picks a template and an animation, watches the live preview, and exports a signature that animates in their recipients' inboxes.

**Why this priority**: This is the product. Without an animation that plays in real email, nothing else has value.

**Independent Test**: Enter details, export, install the result in one supported email client, send a message, and confirm the recipient sees it animate and can click its links.

**Acceptance Scenarios**:

1. **Given** a first-time visitor, **When** the creator opens, **Then** a complete example signature is shown animating and no account is required.
2. **Given** the editor is open, **When** the user changes any field, **Then** the preview updates without a manual refresh.
3. **Given** a name and one contact method, **When** the user exports, **Then** they receive a signature whose content and look match the preview.
4. **Given** an exported signature in a client that plays animated images, **When** a recipient opens the email, **Then** the animation plays and the links work.
5. **Given** a client that does not play animated images, **When** a recipient opens the email, **Then** they see a complete, readable signature with no missing content.

---

### User Story 2 - Customize it to be your own (Priority: P2)

A person makes the signature reflect their identity: photo or logo, brand colors, social links, layout, and the style and speed of the animation.

**Why this priority**: Personal customization is what separates this from handing everyone the same animated signature.

**Independent Test**: Starting from the same details, make two signatures with different templates, colors and animations, and confirm that both exports are distinct and match their previews.

**Acceptance Scenarios**:

1. **Given** the editor, **When** the user switches template or animation, **Then** their details are kept and the preview reflects the choice.
2. **Given** a photo or logo on the user's device, **When** they add it, **Then** it appears in the preview and export, cropped to fit the template.
3. **Given** a brand color that is hard to read on the background, **When** it is applied, **Then** text stays readable and the user is told about any adjustment.
4. **Given** a customized signature, **When** the user returns later on the same device, **Then** their work is still there.

---

### User Story 3 - Ask an AI agent to make it (Priority: P2)

A person asks an AI agent, such as Claude, for an animated signature in plain language. Using the supplied skill, the agent gathers missing details, generates the signature, and returns ready-to-install files.

**Why this priority**: It is an explicit goal and a key differentiator, but it depends on the generation capability from Story 1.

**Independent Test**: In an agent with the skill installed, ask for a signature with given details and a described style, and confirm that installable files are produced without opening the web creator.

**Acceptance Scenarios**:

1. **Given** the skill is installed, **When** the user supplies details and a style such as "minimal, blue, subtle", **Then** the agent produces an animated signature consistent with them.
2. **Given** a required detail is missing, **When** the user makes a request, **Then** the agent asks for it instead of inventing it.
3. **Given** identical details and choices, **When** a signature is made by the agent and by the web creator, **Then** the results have equivalent content, layout and animation.
4. **Given** invalid input, **When** generation is attempted, **Then** the agent receives a message naming the problem field and how to fix it.

---

### User Story 4 - Install it in my email client (Priority: P3)

A person chooses their email client and gets the right export format with short installation steps.

**Why this priority**: Clients differ in how they accept signatures. Guidance prevents failed installs, though experienced users can manage without it.

**Independent Test**: Follow only the on-screen steps for each supported client and confirm the signature is installed.

**Acceptance Scenarios**:

1. **Given** the export view, **When** the user selects a client, **Then** they see the matching export and steps, plus an honest statement of whether animation will play.
2. **Given** a signature that exceeds the selected client's limits, **When** the user exports, **Then** they are warned beforehand and offered a way to reduce it.

### Edge Cases

- Very long names, titles or URLs wrap or shrink without breaking the layout or hiding content.
- Names with accents or non-Latin characters, including right-to-left scripts, display correctly.
- Unsupported, corrupt or oversized images are rejected with a clear message, and existing work is kept.
- Empty optional fields leave no gaps, stray separators or dead links.
- Unsafe link types and markup typed into fields never become active content in the export.
- When a recipient's client blocks images, the name and key contact details remain readable as text.
- Signatures remain legible when a client applies dark mode.
- A Drive link that is private, deleted, or not an image is reported clearly and never exported silently.
- An animation that would exceed the size limit is reduced, or the user is told what to change.

## Requirements *(mandatory)*

### Functional Requirements

**Creating and customizing**

- **FR-001**: Users MUST be able to create and export a signature without an account.
- **FR-002**: Users MUST be able to enter name, job title, company, email, phone, website, address, a call to action, and social links. Only name and one contact method are required.
- **FR-003**: Users MUST be able to add a photo and a logo from their device; a signature without either MUST still look complete.
- **FR-004**: System MUST offer at least 6 visually distinct templates.
- **FR-005**: System MUST offer at least 6 distinct animation styles, plus a "no animation" option.
- **FR-006**: Users MUST be able to set accent color, text color, font choice, animation speed, and whether the animation loops or plays once.
- **FR-006a**: By default the whole signature MUST animate: each line closes, then opens in turn, then the picture animation plays. Users MUST be able to choose "picture only" instead, and pick from at least 5 ways for lines to open.
- **FR-006b**: Users MUST be able to add optional text of their own and choose its section: under the job title, with the contact details, or at the bottom.
- **FR-006c**: Users MUST be able to clean up a small, blurry or noisy picture on their own device, and to go back to the original.
- **FR-007**: System MUST show a live animated preview that uses the same output as the export.
- **FR-008**: System MUST keep the user's work on their device between visits and let them reset it.

**Email output**

- **FR-009**: Exported animation MUST play in email clients that support animated images, without scripts or recipient action.
- **FR-010**: The first frame of every animation MUST be a complete, readable signature.
- **FR-011**: Name and contact details MUST be present as real text, or as the picture's alternative text when the whole signature animates. Links MUST be individually clickable real text. The website MUST appear as a short icon link that shows its address on hover.
- **FR-012**: Images MUST carry alternative text.
- **FR-013**: System MUST provide exports for Gmail, Outlook and Apple Mail, plus a generic download, each with installation steps.
- **FR-014**: System MUST check each export against the selected client's known limits and warn before export when it exceeds them.
- **FR-015**: System MUST state per client whether animation is expected to play, and MUST NOT claim support that has not been verified.
- **FR-016**: Animations MUST NOT flash more than three times per second.

- **FR-025**: Users MUST be able to use a public image link, including a normal Google Drive share link, for their photo, logo, or exported animation. The system MUST turn a Drive share link into one that displays as an image.
- **FR-027**: Users MUST be able to copy the finished signature in one action, with its animation included, and paste it into their email client. A public link or image hosting MUST NOT be required.
- **FR-026**: System MUST check that a supplied link loads as an image, explain how to fix sharing settings when it does not, and warn that deleting or unsharing the file breaks signatures already sent.

**Safety and privacy**

- **FR-017**: System MUST validate all input and neutralize unsafe links and markup.
- **FR-018**: Personal details and images MUST stay on the user's device unless the user chooses to send them elsewhere.
- **FR-019**: Exports MUST NOT contain tracking.

**Agent skill**

- **FR-020**: System MUST include an installable skill that lets an AI agent generate signatures without the web creator.
- **FR-021**: The skill and the web creator MUST share the same templates, animations, validation and output rules.
- **FR-022**: The skill MUST tell the agent which details to collect, which options exist, and how to match a described style to them.
- **FR-023**: Agent generation MUST accept a structured description of a signature and return the installable files with a summary and any warnings.
- **FR-024**: Users MUST be able to save a signature's settings from the web creator and reuse them with an agent, and the reverse.

### Key Entities

- **Signature**: One person's signature: identity details, links, images, and design choices. Can be saved and reopened.
- **Template**: A named layout defining where details, images and links appear.
- **Animation Style**: A named motion effect with adjustable speed and looping, compatible with one or more templates.
- **Export**: The installable result for a particular client, with its files, steps and warnings.
- **Client Profile**: What is known about an email client: limits, animation support, and installation steps.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time user can go from opening the creator to an exported signature in under 5 minutes.
- **SC-002**: Preview changes appear within 1 second of an edit.
- **SC-003**: Every template and animation combination offered produces a first frame containing all entered details.
- **SC-004**: Signatures display correctly, with working links, in all three named clients, confirmed by sending real messages.
- **SC-005**: Total image weight of a default signature is under 1 MB.
- **SC-006**: 9 out of 10 test users install their signature using only the provided steps.
- **SC-007**: An agent with the skill produces a valid signature on the first attempt in at least 9 of 10 varied requests with complete details.
- **SC-008**: All default templates and colors meet recognized accessibility contrast guidance for body text.

## Assumptions

- The first version is free, single-user and without accounts; team management and analytics are out of scope.
- The first version does not host images. Users copy the signature with the animation embedded and paste it. If a client drops the picture, they add the downloaded animation with its image button. Built-in hosting would simplify installation but would require storing user images, so it is deferred.
- Email clients do not run scripts and support styled motion unevenly, so animated images are the delivery method.
- Some email clients, notably certain Outlook desktop versions, show only the first frame; this is expected behavior.
- The creator is designed for desktop first and remains usable on mobile.
- The interface is in English; signature content can be in any language.
- The reference project is inspiration only; its code, artwork and templates are not copied.
