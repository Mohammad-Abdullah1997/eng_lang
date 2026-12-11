// CI red test (P0.3): a deliberate type error. This PR must fail CI and will be closed, never merged.
export const broken: number = "not a number";
