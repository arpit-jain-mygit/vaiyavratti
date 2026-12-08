// Feature flags: one true/false switch per new feature.
//
// How to use it:
// 1. Add a flag here when a new feature starts. Set it to false until the feature is ready.
// 2. Wrap the feature with isOn('name') so it only shows when the flag is true.
// 3. Once the feature is stable, delete the flag here and remove its isOn() checks.
//
// Flags are set in this file, so a change goes out with the normal PR and deploy flow.

export const FLAGS = {
  // example: newFeature: false,
} as const;

export type FlagName = keyof typeof FLAGS;

// Returns true when the flag is on. Use this instead of reading FLAGS directly.
export function isOn(flag: FlagName): boolean {
  return FLAGS[flag] === true;
}
